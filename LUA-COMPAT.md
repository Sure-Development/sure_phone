# LUA Compatibility Guide

This project has two kinds of state:

- Local-only UI state: saved in browser `localStorage`; do not persist in database.
- Database/gameplay state: sent to Lua through `RegisterNUICallback`.

Home app order, app grouping, group name, and group color are local-only. They are stored under `sure_phone:home-layout` and no longer call Lua events.

## Resource Setup

Build the NUI before starting the resource.

```bash
bun run build
```

Use the built files in `fxmanifest.lua`.

```lua
fx_version 'cerulean'
game 'gta5'
lua54 'yes'

ui_page 'dist/index.html'

files {
  'dist/index.html',
  'dist/assets/*'
}

client_scripts {
  'client.lua'
}
```

## Strict Lua To NUI Events

Only send the event shape shown here. The React side validates payloads with Zod.

Current Lua-to-NUI listener surface:

- `phone:visibility`
- `phone:profile`
- `phone:bank:transaction`
- `phone:notification`

If you send any other `SendNUIMessage` type, the current React app will ignore it until a matching `useValidatedEvent` handler is added.

### Show Or Hide Phone

```lua
SendNUIMessage({
  type = 'phone:visibility',
  data = {
    visible = true
  }
})
```

```lua
SendNUIMessage({
  type = 'phone:visibility',
  data = {
    visible = false
  }
})
```

### Hydrate Player Profile

Use this when the player loads or when Lua receives fresh profile data from your database. This updates React state only; it does not call back to Lua.

```lua
SendNUIMessage({
  type = 'phone:profile',
  data = {
    name = 'Alex Rivera',
    number = '555-0198'
  }
})
```

### Add Bank Transaction History

Use this for every transaction involving the player, not only transfers made from this phone. Positive `amount` means money entered the player account. Negative `amount` means money left the player account.

If `balance` is provided, the UI uses it as the exact new balance from your database. If `balance` is omitted, the UI adds `amount` to the current local balance.

```lua
SendNUIMessage({
  type = 'phone:bank:transaction',
  data = {
    id = 'tx-20260506-0001',
    date = '2026-05-06',
    time = '14:22',
    recipient = 'Maya Chen',
    amount = 900,
    balance = 129350,
    notify = true
  }
})
```

Valid withdrawal/payment example:

```lua
SendNUIMessage({
  type = 'phone:bank:transaction',
  data = {
    id = 'tx-20260506-0002',
    date = '2026-05-06',
    time = '14:31',
    recipient = 'Vehicle Rental',
    amount = -350,
    balance = 129000,
    notify = true
  }
})
```

### Add Notification

Notifications are local-only and saved in `localStorage`. Supported apps are `bank`, `message`, and `call`.

```lua
SendNUIMessage({
  type = 'phone:notification',
  data = {
    app = 'message',
    title = 'Maya Chen',
    body = 'Where are you?',
    createdAt = 'now'
  }
})
```

```lua
SendNUIMessage({
  type = 'phone:notification',
  data = {
    app = 'bank',
    title = 'Sure Bank',
    body = 'Maya Chen transferred $900',
    createdAt = '2m'
  }
})
```

```lua
SendNUIMessage({
  type = 'phone:notification',
  data = {
    app = 'call',
    title = 'Noah Brooks',
    body = 'Missed video call',
    createdAt = 'now'
  }
})
```

## Focus Example

```lua
local phoneOpen = false

local function setPhoneVisible(visible)
  phoneOpen = visible
  SetNuiFocus(visible, visible)
  SendNUIMessage({
    type = 'phone:visibility',
    data = {
      visible = visible
    }
  })
end

RegisterCommand('phone', function()
  setPhoneVisible(not phoneOpen)
end, false)
```

## Callback Helper

All NUI callbacks must call `cb`. Return `{ ok = true }` for success.

```lua
local function nui(eventName, handler)
  RegisterNUICallback(eventName, function(data, cb)
    local ok, result = pcall(handler, data or {})

    if not ok then
      print(('[sure_phone] %s failed: %s'):format(eventName, result))
      cb({
        ok = false,
        error = tostring(result)
      })
      return
    end

    cb(result or {
      ok = true
    })
  end)
end
```

## Database-Backed Callback Events

These callbacks represent state you usually save in a database or forward to the server.

### Contacts

`phone:contacts:upsert`

```lua
nui('phone:contacts:upsert', function(data)
  -- data = { id = 'maya', name = 'Maya Chen', gameNumber = '241', imageUrl = 'https://...' }
  TriggerServerEvent('sure_phone:contacts:upsert', data)
  return { ok = true }
end)
```

`phone:contacts:delete`

```lua
nui('phone:contacts:delete', function(data)
  -- data = { contactId = 'maya' }
  TriggerServerEvent('sure_phone:contacts:delete', data.contactId)
  return { ok = true }
end)
```

Legacy contact action aliases still exist in UI action modules:

```lua
nui('phone:contacts:save', function(data)
  TriggerServerEvent('sure_phone:contacts:upsert', data)
  return { ok = true }
end)

nui('phone:contacts:remove', function(data)
  TriggerServerEvent('sure_phone:contacts:delete', data.contactId)
  return { ok = true }
end)
```

### Messages

`phone:messages:send`

```lua
nui('phone:messages:send', function(data)
  -- data = { contactId = 'maya', sender = 'me', body = 'Hello', kind = 'text' }
  -- kind must be 'text', 'image', or 'location'
  TriggerServerEvent('sure_phone:messages:send', data)
  return { ok = true }
end)
```

`phone:messages:delete`

```lua
nui('phone:messages:delete', function(data)
  -- data = { messageId = 'msg-123' }
  TriggerServerEvent('sure_phone:messages:delete', data.messageId)
  return { ok = true }
end)
```

`phone:messages:openChat`

```lua
nui('phone:messages:openChat', function(data)
  -- data = { contactId = 'maya' }
  return { ok = true }
end)
```

### Bank

`phone:bank:transfer`

```lua
nui('phone:bank:transfer', function(data)
  -- data = { recipient = 'Maya Chen', amount = 2500 }
  TriggerServerEvent('sure_phone:bank:transfer', data.recipient, tonumber(data.amount))
  return { ok = true }
end)
```

After your server confirms any transfer or external transaction, send `phone:bank:transaction` back to the player so the Bank app history includes every transaction involving them.

### Calls

Both names may be emitted by the current UI.

```lua
nui('phone:call:start', function(data)
  -- data = { number = '555-0198', video = false }
  TriggerServerEvent('sure_phone:calls:start', data.number, data.video == true)
  return { ok = true }
end)

nui('phone:startCall', function(data)
  -- data = { number = '555-0198', video = true }
  TriggerServerEvent('sure_phone:calls:start', data.number, data.video == true)
  return { ok = true }
end)
```

### Photos

`phone:photos:add`

```lua
nui('phone:photos:add', function(data)
  -- data = { url = 'https://...' }
  TriggerServerEvent('sure_phone:photos:add', data.url)
  return { ok = true }
end)
```

`phone:photos:delete`

```lua
nui('phone:photos:delete', function(data)
  -- data = { photoId = 'photo-123' }
  TriggerServerEvent('sure_phone:photos:delete', data.photoId)
  return { ok = true }
end)
```

`phone:photos:view`

```lua
nui('phone:photos:view', function(data)
  -- data = { photoId = 'photo-123' }
  return { ok = true }
end)
```

### Settings And Profile

Settings are usually player preferences. Save them if you want them to persist across devices/reconnects.

```lua
nui('phone:settings:update', function(data)
  -- data may contain { scale = 1.0, wallpaper = '...', ringtone = 'Opening' }
  TriggerServerEvent('sure_phone:settings:update', data)
  return { ok = true }
end)

nui('phone:profile:update', function(data)
  -- data = { name = 'Alex Rivera', number = '555-0198' }
  TriggerServerEvent('sure_phone:profile:update', data)
  return { ok = true }
end)
```

### Camera

`phone:camera:switch`

```lua
nui('phone:camera:switch', function(data)
  -- data = { front = true }
  return { ok = true }
end)
```

`phone:camera:capture`

```lua
nui('phone:camera:capture', function(data)
  -- data = { ratio = '16:9', front = false, filter = 'Normal' }
  return { ok = true }
end)
```

The capture flow also posts to `screenshot-basic` and expects `{ url = 'https://...' }`.

```lua
RegisterNUICallback('screenshot-basic', function(data, cb)
  -- data = { ratio = '16:9', front = false, filter = 'Normal' }
  exports['screenshot-basic']:requestScreenshotUpload('https://your-upload-endpoint.example/upload', 'files[]', function(result)
    local decoded = json.decode(result)
    local url = decoded
      and decoded.attachments
      and decoded.attachments[1]
      and decoded.attachments[1].url

    cb({
      url = url
    })
  end)
end)
```

### Instagram

```lua
nui('phone:instagram:createPost', function(data)
  -- data = { imageUrl = 'https://...', caption = 'Late run through Vinewood.' }
  TriggerServerEvent('sure_phone:instagram:createPost', data)
  return { ok = true }
end)

nui('phone:instagram:likePost', function(data)
  -- data = { postId = 'ig-1', liked = true }
  TriggerServerEvent('sure_phone:instagram:likePost', data.postId, data.liked == true)
  return { ok = true }
end)

nui('phone:instagram:createComment', function(data)
  -- data = { postId = 'ig-1', body = 'Nice shot' }
  TriggerServerEvent('sure_phone:instagram:createComment', data)
  return { ok = true }
end)

nui('phone:instagram:createStory', function(data)
  -- data = { imageUrl = 'https://...' }
  TriggerServerEvent('sure_phone:instagram:createStory', data.imageUrl)
  return { ok = true }
end)

nui('phone:instagram:viewStory', function(data)
  -- data = { storyId = 'story-1' }
  return { ok = true }
end)
```

### X

```lua
nui('phone:x:createPost', function(data)
  -- data = { body = 'What is happening?' }
  TriggerServerEvent('sure_phone:x:createPost', data.body)
  return { ok = true }
end)

nui('phone:x:likePost', function(data)
  -- data = { postId = 'tw-1', liked = true }
  TriggerServerEvent('sure_phone:x:likePost', data.postId, data.liked == true)
  return { ok = true }
end)

nui('phone:x:createComment', function(data)
  -- data = { postId = 'tw-1', body = 'reply text' }
  TriggerServerEvent('sure_phone:x:createComment', data)
  return { ok = true }
end)
```

### Calculator

Calculator events are optional analytics/logging. Do not save them unless your server needs audit logs.

```lua
nui('phone:calculator:press', function(data)
  -- data = { value = '7' }
  return { ok = true }
end)

nui('phone:calculator:calculate', function(data)
  -- data = { expression = '2 + 2', result = '4' }
  return { ok = true }
end)

nui('phone:calculator:clear', function(data)
  -- data = {}
  return { ok = true }
end)
```

## Local-Only Features

Do not register callbacks for these unless you intentionally change the React code:

- Home app reorder
- App grouping
- Group name
- Group color
- Lock screen notifications

These are persisted in browser `localStorage`, so they survive NUI reloads for the same client without database writes.

Notifications are cleared automatically when the player opens the related app:

- `bank`: clears on `/bank` and `/bank/transfer`
- `message`: clears on `/messages`
- `call`: clears on `/call`

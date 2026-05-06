# Localizing Global/Table Function

This practice improves performance by reducing table lookups and can make code more readable.

## Good
```lua
local info = lib.print.info
local warning = lib.print.warning
local error = lib.print.error

info('Hello World')
warning('Hello World')
error('Hello World')
```

## Bad
```lua
lib.print.info('Hello World')
lib.print.warning('Hello World')
lib.print.error('Hello World')
```
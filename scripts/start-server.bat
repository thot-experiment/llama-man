@echo off
cd ..
setlocal
title llama-server

set "TARGET_MODEL=%~1"
set "PRESET_INI=models.ini"
set "BASE_INI=models.ini"
set "RUN_INI=tmp\run_models.ini"

if not "%TARGET_MODEL%"=="" (
    powershell -NoProfile -Command "$sec = '[%TARGET_MODEL%]'; $esc = [regex]::Escape($sec); $txt = [IO.File]::ReadAllText('%BASE_INI%'); $txt = $txt -replace $esc, \"$sec`r`nload-on-startup = true\"; [IO.File]::WriteAllText('%RUN_INI%', $txt)"
    set "PRESET_INI=%RUN_INI%"
)
@echo on
echo %PRESET_INI%
set "LLAMA_SERVER_PATH=engines\default\llama-server.exe"

"%LLAMA_SERVER_PATH%" --models-preset "%PRESET_INI%" --metrics --models-max 1 --mmap --mlock -dio --webui-mcp-proxy --tools all --port 8080 --host 0.0.0.0

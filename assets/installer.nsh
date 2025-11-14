; Verifi OneHub Installer Configuration
; Custom NSIS installer configuration

!macro customInstall
  ; Create shortcuts
  CreateShortcut "$DESKTOP\Verifi OneHub.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  CreateShortcut "$SMPROGRAMS\Verifi OneHub.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  
  ; Set file associations
  WriteRegStr HKCR ".verifi" "" "VerifiWorkspace"
  WriteRegStr HKCR "VerifiWorkspace" "" "Verifi OneHub Workspace"
  WriteRegStr HKCR "VerifiWorkspace\DefaultIcon" "" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  WriteRegStr HKCR "VerifiWorkspace\shell\open\command" "" '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" "%1"'
!macroend

!macro customUnInstall
  ; Remove shortcuts
  Delete "$DESKTOP\Verifi OneHub.lnk"
  Delete "$SMPROGRAMS\Verifi OneHub.lnk"
  
  ; Remove file associations
  DeleteRegKey HKCR ".verifi"
  DeleteRegKey HKCR "VerifiWorkspace"
!macroend
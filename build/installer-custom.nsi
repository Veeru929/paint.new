; Classic Paint Web - per-user Windows installer.
; Compiled with makensis directly (see npm run build:installer).

Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"

!define APP_NAME "Classic Paint Web"
!define APP_VERSION "0.2.0"
!define APP_PUBLISHER "Veeru929"
!define APP_EXE "Classic Paint Web.exe"
!define APP_KEY "Software\Veeru929\ClassicPaintWeb"
!define PROG_ID "ClassicPaintWeb"

Name "${APP_NAME}"
OutFile "..\release\Classic-Paint-Web-Setup-${APP_VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\Classic Paint Web"
InstallDirRegKey HKCU "${APP_KEY}" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
CRCCheck on
XPStyle on

VIProductVersion "0.2.0.0"
VIAddVersionKey "ProductName" "${APP_NAME}"
VIAddVersionKey "ProductVersion" "${APP_VERSION}"
VIAddVersionKey "FileDescription" "${APP_NAME} installer"
VIAddVersionKey "FileVersion" "${APP_VERSION}"
VIAddVersionKey "CompanyName" "${APP_PUBLISHER}"
VIAddVersionKey "LegalCopyright" "${APP_PUBLISHER}"

!define MUI_ABORTWARNING
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP_EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Open ${APP_NAME}"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

; Associate one extension with this app, per user, so it shows up in
; Settings > Apps > Default apps > Choose defaults by file type.
!macro RegisterExtension EXT
  WriteRegStr HKCU "Software\Classes\.${EXT}\OpenWithProgids" "${PROG_ID}.${EXT}" ""
  WriteRegStr HKCU "Software\Classes\${PROG_ID}.${EXT}" "" "${APP_NAME} image"
  WriteRegStr HKCU "Software\Classes\${PROG_ID}.${EXT}\DefaultIcon" "" "$INSTDIR\${APP_EXE},0"
  WriteRegStr HKCU "Software\Classes\${PROG_ID}.${EXT}\shell\open\command" "" '"$INSTDIR\${APP_EXE}" "%1"'
  WriteRegStr HKCU "${APP_KEY}\Capabilities\FileAssociations" ".${EXT}" "${PROG_ID}.${EXT}"
!macroend

!macro UnregisterExtension EXT
  DeleteRegValue HKCU "Software\Classes\.${EXT}\OpenWithProgids" "${PROG_ID}.${EXT}"
  DeleteRegKey HKCU "Software\Classes\${PROG_ID}.${EXT}"
!macroend

Section "Classic Paint Web" SecMain
  SetOutPath "$INSTDIR"
  File /r "..\release\win-unpacked\*.*"

  WriteUninstaller "$INSTDIR\Uninstall.exe"

  CreateDirectory "$SMPROGRAMS\${APP_NAME}"
  CreateShortcut "$SMPROGRAMS\${APP_NAME}\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
  CreateShortcut "$SMPROGRAMS\${APP_NAME}\Uninstall ${APP_NAME}.lnk" "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0

  ; Show the app in the Explorer "Open with" menu for every supported type.
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}" "FriendlyAppName" "${APP_NAME}"
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\DefaultIcon" "" "$INSTDIR\${APP_EXE},0"
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\shell\open\command" "" '"$INSTDIR\${APP_EXE}" "%1"'
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".png" ""
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".jpg" ""
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".jpeg" ""
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".bmp" ""
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".gif" ""
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".webp" ""
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".tif" ""
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".tiff" ""
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".avif" ""
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".ico" ""
  WriteRegStr HKCU "Software\Classes\Applications\${APP_EXE}\SupportedTypes" ".pdf" ""

  WriteRegStr HKCU "${APP_KEY}" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${APP_KEY}" "Version" "${APP_VERSION}"
  WriteRegStr HKCU "${APP_KEY}\Capabilities" "ApplicationName" "${APP_NAME}"
  WriteRegStr HKCU "${APP_KEY}\Capabilities" "ApplicationDescription" "Local-first Paint-style image editor"
  WriteRegStr HKCU "Software\RegisteredApplications" "${APP_NAME}" "${APP_KEY}\Capabilities"

  !insertmacro RegisterExtension png
  !insertmacro RegisterExtension jpg
  !insertmacro RegisterExtension jpeg
  !insertmacro RegisterExtension bmp
  !insertmacro RegisterExtension gif
  !insertmacro RegisterExtension webp
  !insertmacro RegisterExtension tif
  !insertmacro RegisterExtension tiff
  !insertmacro RegisterExtension avif
  !insertmacro RegisterExtension ico
  !insertmacro RegisterExtension pdf

  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PROG_ID}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PROG_ID}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PROG_ID}" "Publisher" "${APP_PUBLISHER}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PROG_ID}" "DisplayIcon" "$INSTDIR\${APP_EXE},0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PROG_ID}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PROG_ID}" "InstallLocation" "$INSTDIR"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PROG_ID}" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PROG_ID}" "NoRepair" 1

  ; Refresh the shell icon/association cache.
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, i 0, i 0)'
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\${APP_NAME}.lnk"
  Delete "$SMPROGRAMS\${APP_NAME}\${APP_NAME}.lnk"
  Delete "$SMPROGRAMS\${APP_NAME}\Uninstall ${APP_NAME}.lnk"
  RMDir "$SMPROGRAMS\${APP_NAME}"

  !insertmacro UnregisterExtension png
  !insertmacro UnregisterExtension jpg
  !insertmacro UnregisterExtension jpeg
  !insertmacro UnregisterExtension bmp
  !insertmacro UnregisterExtension gif
  !insertmacro UnregisterExtension webp
  !insertmacro UnregisterExtension tif
  !insertmacro UnregisterExtension tiff
  !insertmacro UnregisterExtension avif
  !insertmacro UnregisterExtension ico
  !insertmacro UnregisterExtension pdf

  DeleteRegKey HKCU "Software\Classes\Applications\${APP_EXE}"
  DeleteRegValue HKCU "Software\RegisteredApplications" "${APP_NAME}"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PROG_ID}"
  DeleteRegKey HKCU "${APP_KEY}"

  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.*"
  RMDir "$INSTDIR"

  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, i 0, i 0)'
SectionEnd

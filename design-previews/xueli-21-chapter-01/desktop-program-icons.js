// Original 32px Star Pixel artwork, shown in a frameless 72px desktop slot.
// Artwork: Starciad, https://github.com/Starciad/star-pixel-icon-theme
// CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/
// Original PNG files are unmodified. Full credits and hashes are local.
const icon=(file,palette,zh,en)=>({file:'desktop-icons/star-pixel/'+file,palette,label:{zh,en},nativeSize:32});
export const DESKTOP_PROGRAM_ICONS={
  'app-police':icon('network-server.png','sky','警局内部终端','Police terminal'),
  'app-viety':{file:'art/viety-app.png',palette:'mint',label:{zh:'VIETY',en:'VIETY'},nativeSize:32},
  'app-files':icon('folder.png','amber','文件','Files'),
  'app-mail':icon('applications-mail.png','coral','邮件','Mail'),
  'app-browser':icon('applications-internet.png','sky','资料搜索','Source search'),
  'app-casebook':icon('applications-office.png','mint','调查笔记','Investigation notes'),
  'app-notebook':icon('applications-libraries.png','lilac','笔记本','Notebook'),
  'folder-documents':icon('folder-documents.png','amber','文档文件夹','Documents folder'),
  'folder-search':icon('folder-saved-search.png','sky','资料文件夹','Sources folder'),
  'folder-bookmark':icon('folder-bookmark.png','lilac','网页文件夹','Web pages folder'),
  'folder-unsorted':icon('folder-temp.png','neutral','未整理文件夹','Unsorted folder'),
  'folder-interviews':icon('folder-image-people.png','mint','采访文件夹','Interviews folder'),
};
export const FOLDER_ICON_IDS={
  'vera-private':'folder-documents','commercial-weekly':'folder-bookmark',entertainment:'folder-bookmark','snowley-folklore':'folder-bookmark','snowley-profiles':'folder-bookmark',
  'police-public':'folder-documents',
  'unresolved-cases':'folder-documents',
  personal:'folder-documents',unsorted:'folder-unsorted',weekly:'folder-bookmark',
  directory:'folder-search',interview:'folder-interviews',mail:'app-mail',
  'north-shore':'folder-bookmark',riverbend:'folder-bookmark',youth:'folder-bookmark',
  hotel:'folder-documents','riverbend-weekly':'folder-bookmark','outside-window':'folder-bookmark',viety:'folder-bookmark','ohio-life':'folder-bookmark','snowley-evening':'folder-bookmark',
};

// 기존 갤러리 조회용 프로젝트의 doGet을 이 코드로 교체하세요.
// 사진 업로드용 별도 프로젝트는 수정하지 않습니다.
const GALLERY_ROOT = '1blMbtK8dyJwQYF8JicckuoMQI8_G2qNN';
const GUEST_PHOTOS = '1ZLTJdJFM3RmLHxoZg0udP4wlsVIHWDKy';
const CATEGORIES = {
  wedding: ['웨딩포토','웨딩사진','wedding'],
  date: ['데이트','date'],
  congrats: ['다정한 축하','축하','congrats'],
  video: ['축하영상','video']
};
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    let folder;
    if (p.folderId === GUEST_PHOTOS) {
      folder = DriveApp.getFolderById(GUEST_PHOTOS);
    } else {
      if (p.rootFolderId !== GALLERY_ROOT || !CATEGORIES[p.category]) throw new Error('지원하지 않는 폴더 요청');
      const root = DriveApp.getFolderById(GALLERY_ROOT);
      const children = root.getFolders();
      const norm = s => s.replace(/\s/g,'').toLowerCase();
      const names = CATEGORIES[p.category].map(norm);
      while (children.hasNext()) {
        const child = children.next();
        if (names.includes(norm(child.getName()))) { folder = child; break; }
      }
      if (!folder) throw new Error(CATEGORIES[p.category][0] + ' 폴더를 상위 폴더 안에 만들어주세요');
    }
    const files = folder.getFiles(), result = [];
    while (files.hasNext()) {
      const file = files.next(), mimeType = file.getMimeType();
      if (/^(image|video)\//.test(mimeType)) result.push({id:file.getId(),name:file.getName(),mimeType:mimeType});
    }
    result.sort((a,b)=>a.name.localeCompare(b.name,'ko',{numeric:true,sensitivity:'base'}));
    return json(result, p.callback);
  } catch(error) { return json({error:error.message}, p.callback); }
}
function json(value, callback) {
  const data = JSON.stringify(value).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  if (callback && /^galleryCallback_[A-Za-z0-9_]+$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + data + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(data).setMimeType(ContentService.MimeType.JSON);
}

// Build-time URL versioning; product state and native model code are unchanged.
export function versionLocalAsset(value, version) {
  if (!/^[a-f0-9]{20,64}$/.test(version)) throw new TypeError('Expected a content-derived asset version.');
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) return value;
  const [path] = value.split(/[?#]/);
  if (!/\.(?:m?js|css)$/.test(path) || /(?:^|\/)api\//.test(path)) return value;
  const hashAt=value.indexOf('#'), body=hashAt<0?value:value.slice(0,hashAt), hash=hashAt<0?'':value.slice(hashAt);
  return body+(body.includes('?')?'&':'?')+'v='+version+hash;
}
export function versionHtmlAssets(source, version) {
  return source.replace(/\b(src|href)=(['"])([^'"\s]+)\2/g,(whole,key,quote,value)=>`${key}=${quote}${versionLocalAsset(value,version)}${quote}`);
}
export function versionModuleAssets(source, version) {
  return source.replace(/(['"])(\.{1,2}\/[^'"\s]+)\1/g,(whole,quote,value)=>`${quote}${versionLocalAsset(value,version)}${quote}`);
}

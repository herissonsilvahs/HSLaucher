export function safUriToPath(uri: string): string | null {
  try {
    if (!uri.startsWith('content://')) {
      return uri;
    }

    const decoded = decodeURIComponent(uri);

    if (decoded.includes('com.android.externalstorage.documents')) {
      const match = decoded.match(/tree\/(.+?)(?:\/document\/.*)?$/);
      if (match) {
        const treePath = match[1];
        
        if (treePath.startsWith('primary:')) {
          const relativePath = treePath.replace('primary:', '');
          return `/storage/emulated/0/${relativePath}`;
        }
        
        if (treePath.includes(':')) {
          const [storageId, relativePath] = treePath.split(':');
          return `/storage/${storageId}/${relativePath}`;
        }
      }
    }

    return null;
  } catch {
    return null;
  }
}

export function getDisplayPath(uri: string): string {
  const realPath = safUriToPath(uri);
  if (realPath) {
    return realPath;
  }

  const decoded = decodeURIComponent(uri);
  return decoded
    .replace('content://com.android.externalstorage.documents/tree/', '')
    .replace(/:/g, '/');
}


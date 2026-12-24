import { useEffect, useMemo, useState } from 'react';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Chosen photos with their previews, checked against the API's size limit. */
export function usePhotoFiles(maxMegabytes: number, many = true) {
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState('');
  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  function add(list: FileList | null) {
    const chosen = [...(list ?? [])];
    if (chosen.length === 0) return;
    if (chosen.some((file) => !TYPES.includes(file.type))) return setProblem('Use JPG, PNG or WebP photos.');
    if (chosen.some((file) => file.size > maxMegabytes * 1024 * 1024)) return setProblem(`Each photo can be up to ${maxMegabytes} MB.`);
    setProblem('');
    setFiles((current) => (many ? [...current, ...chosen] : chosen.slice(0, 1)));
  }
  const remove = (index: number) => setFiles((current) => current.filter((_, position) => position !== index));
  const clear = () => setFiles([]);
  return { files, previews, problem, add, remove, clear };
}

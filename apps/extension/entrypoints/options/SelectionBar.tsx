import { useTranslation } from 'react-i18next';
import { ChevronDown, FolderInput, Share2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { Folder } from '@/utils/collect/store';
import { FolderMenuItems } from './FolderMenuItems';

export function SelectionBar({
  count, total, folders, onSelectAll, onClear, onMove, onDelete, onShare,
}: {
  count: number;
  total: number;
  folders: Folder[];
  onSelectAll: () => void;
  onClear: () => void;
  onMove: (folderId: string | null) => void;
  onDelete: () => void;
  onShare: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-9 flex-wrap items-center gap-2 rounded-2xl border bg-white/80 py-1 pr-1 pl-3 text-sm">
      <span className="font-medium tabular-nums">{t('collect.selected', { n: count })}</span>
      {count < total && (
        <Button variant="link" size="sm" className="px-1" onClick={onSelectAll}>
          {t('collect.selectAll')}
        </Button>
      )}
      <div className="ml-auto flex flex-wrap items-center justify-end gap-1">
        <Button variant="outline" size="sm" onClick={onShare}>
          <Share2 />{t('collectionShare.menu')}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <FolderInput />
              {t('collect.moveTo')}
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <FolderMenuItems folders={folders} onPick={onMove} />
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="outline" size="sm" className="text-destructive" onClick={onDelete}>
          <Trash2 />
          {t('collect.delete')}
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onClear} aria-label={t('collect.cancel')}>
          <X />
        </Button>
      </div>
    </div>
  );
}

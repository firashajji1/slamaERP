import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

export function Modal({
  titre,
  ouvert,
  onOpenChange,
  children,
}: {
  titre: string;
  ouvert: boolean;
  onOpenChange: (ouvert: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={ouvert} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-950/30" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[92vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-erp">
          <div className="mb-4 flex items-center justify-between">
            <Dialog.Title className="text-lg font-semibold text-slate-900">{titre}</Dialog.Title>
            <Dialog.Close className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
              <X size={18} />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

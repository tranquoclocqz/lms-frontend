export default function Loading() {
  return (
    <div role="status" className="flex flex-col items-center gap-4">
      <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-brand-soft border-t-brand" />
      <span className="text-sm text-body">Đang tải...</span>
    </div>
  );
}

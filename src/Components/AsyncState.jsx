import { ArrowClockwise } from "@phosphor-icons/react";

function AsyncState({
  icon: Icon,
  title,
  description,
  actionLabel = "Reintentar",
  onAction,
  children,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-12 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
      {Icon ? (
        <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full">
          <Icon size={24} weight="fill" className="text-purple-600" />
        </div>
      ) : null}

      <div className="flex flex-col gap-1 max-w-md">
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        {description ? <p className="text-sm leading-relaxed text-gray-500">{description}</p> : null}
      </div>

      {children}

      {onAction ? (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white transition-colors bg-purple-600 rounded-xl hover:bg-purple-700"
        >
          <ArrowClockwise size={16} weight="bold" />
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export default AsyncState;


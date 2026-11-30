import PropTypes from "prop-types";

const AnalyticsCards = ({ items }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {items.map((item, index) => (
      <div
        key={item.label}
        className="nx-stat group transition hover:-translate-y-1"
      >
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.14em] text-slate-400">
              {item.label}
            </p>
            <p className="mt-2 text-3xl font-black tracking-tight text-slate-900">
              {item.value}
            </p>
          </div>
          <div
            className={`grid h-11 w-11 place-items-center rounded-2xl text-lg shadow-sm ${index % 2 === 0 ? "bg-indigo-50" : "bg-cyan-50"}`}
          >
            {item.icon}
          </div>
        </div>
        {item.caption && (
          <p className="relative z-10 mt-3 text-xs font-medium leading-5 text-slate-500">
            {item.caption}
          </p>
        )}
      </div>
    ))}
  </div>
);

AnalyticsCards.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
        .isRequired,
      icon: PropTypes.node,
      caption: PropTypes.string,
    }),
  ).isRequired,
};

export default AnalyticsCards;

export default function Loading() {
  return (
    <section className="loading-stage" aria-label="Loading page" aria-busy="true">
      <div className="loading-stage-inner">
        <span className="loading-kicker"><i /> DEURALI TRAVEL</span>
        <div className="loading-title-skeleton" />
        <div className="loading-copy-skeleton" />
        <div className="loading-copy-skeleton short" />
        <div className="loading-card-grid"><span /><span /><span /></div>
      </div>
    </section>
  );
}

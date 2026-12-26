export const Panel = ({ title, children, dark }) => <section className={dark ? 'panel dark' : 'panel'}><h2>{title}</h2>{children}</section>
export const Facts = ({ rows }) => <dl className="facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
export const Strip = ({ items }) => <ul className="strip">{items.map(([k, v]) => <li key={k}><b>{v}</b><span>{k}</span></li>)}</ul>
export const History = ({ items }) => !items.length ? <p className="none">No history yet.</p> : <ol className="history">{items.map(([when, title, list], i) => <li key={i}><span className="when">{when}</span><div><h3>{title}</h3><ul>{list.map((x) => <li key={x}>{x}</li>)}</ul></div></li>)}</ol>

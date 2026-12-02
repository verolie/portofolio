function SectionTitle({ title, lead }) {
  return (
    <div className="section-title reveal">
      <h2>{title}</h2>
      {lead && <p className="section-title__lead">{lead}</p>}
    </div>
  );
}

export default SectionTitle;

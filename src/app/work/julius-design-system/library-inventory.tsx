// The categories and their order follow the November docs site. Child parts
// such as sidebar items are documented under their parent component.
const componentGroups = [
  { name: "Actions", glyph: "actions", components: ["Button", "Icon button", "Icon button togglable", "Favorite button"] },
  { name: "Inputs", glyph: "inputs", components: ["Input field", "Search", "Dropdown", "Checkbox", "Toggle"] },
  { name: "Labels and status", glyph: "status", components: ["Label", "Badge", "Chip", "Progress", "Meter"] },
  { name: "Messages", glyph: "feedback", components: ["Toast", "Tooltip"] },
  { name: "Content", glyph: "content", components: ["Card", "Table", "Logo"] },
  { name: "Navigation", glyph: "navigation", components: ["Sidebar", "Site header", "Navigation menu"] },
];

const familyCount = 9;
const findings = [
  { component: "Sidebar", families: 5, label: "Five families", finding: "used the shared sidebar." },
  { component: "Dialog", families: 7, label: "Seven families", finding: "built their own dialogs. We reviewed a shared design for a future release." },
  { component: "Drawer", families: 9, label: "All nine families", finding: "built their own drawer. A shared drawer was my top recommendation. It wasn’t part of the November release." },
];

export function LibraryAudit() {
  return (
    <details className="julius-inventory julius-release-index">
      <summary>See the audit across nine product families<span className="julius-release-toggle" aria-hidden="true" /></summary>
      <p>I reviewed the code for 17 products and prototypes. I grouped versions of the same product together so I could compare what teams shared and what they built on their own.</p>
      <div className="julius-audit-sheet">
        <table>
          <caption className="sr-only">Three findings from the component audit across nine product families</caption>
          <thead><tr><th scope="col">Component</th><th scope="col">What I found in the code</th></tr></thead>
          <tbody>
            {findings.map(({ component, families, label, finding }) => (
              <tr key={component}>
                <th scope="row">
                  <div className="julius-audit-measure">
                    <span>{component}</span>
                    <span className="julius-audit-tally" aria-hidden="true">
                      {Array.from({ length: familyCount }, (_, index) => (
                        <i className={index < families ? "counted" : undefined} key={index} />
                      ))}
                    </span>
                  </div>
                </th>
                <td><strong>{label}</strong> {finding}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function LibraryInventory({ children }: { children: React.ReactNode }) {
  return (
    <details className="julius-release-index" id="november-library">
      <summary>
        <span>Browse all 22 components <small>November release</small></span>
        <span className="julius-release-toggle" aria-hidden="true" />
      </summary>
      <div className="julius-release-groups" id="component-inventory">
        {componentGroups.map(({ name, glyph, components }) => (
          <section key={glyph}>
            <h3>
              <svg width="32" height="32" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
                <use href={`/projects/julius-design-system/component-groups.svg#${glyph}`} />
              </svg>
              {name}
            </h3>
            <ul>
              {components.map(component => <li key={component}>{component}</li>)}
            </ul>
          </section>
        ))}
      </div>
      {children}
    </details>
  );
}

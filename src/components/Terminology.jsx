import React from 'react';

const TERMS = [
  { group: 'Time and rate', items: [
    ['Takt time', 'Available production time ÷ customer demand. The pace needed to meet demand. Shown in seconds per unit.'],
    ['Cycle time (C/T)', 'Time for one step to process one unit, excluding changeover. Set per step in seconds.'],
    ['Changeover (C/O)', 'Time to switch a machine between products, entered in minutes. Its share per unit is changeover ÷ batch size.'],
    ['Effective cycle time (Eff. CT)', 'Cycle time plus the changeover share per unit. Used for capacity.'],
    ['Process time (proc. time)', 'Cycle time corrected for scrap and rework: C/T ÷ yield.'],
    ['Setup time', 'Preparation before a run starts. Reducing it (e.g. with SMED) shrinks the changeover share.'],
    ['Uptime', 'Share of available time the machine is actually running, in %.'],
    ['Available time', 'Shift minutes × number of shifts. The time the line can work each day.'],
  ]},
  { group: 'Capacity and flow', items: [
    ['Capacity', 'Good units a step can produce per day: (available seconds × uptime) ÷ effective CT × yield.'],
    ['Utilization', 'Demand ÷ capacity for a step. Above 100% means the step cannot keep up.'],
    ['Bottleneck', 'The step with the lowest capacity. It limits the output of the whole line.'],
    ['Max output capacity', 'The bottleneck capacity: the most the line can produce per day.'],
    ['Output per day', 'The lower of customer demand and max output capacity.'],
    ['Batch size', 'Units processed or moved together. Larger batches raise WIP and wait time.'],
    ['Scrap / rework (yield)', 'Share of units that must be reworked or thrown away. Yield = 1 − scrap %.'],
    ['Value-added (VA)', 'Steps that change the product in a way the customer pays for.'],
    ['Non value-added (NVA)', 'Steps the customer does not pay for, such as waiting, moving or inspection. Candidates for removal.'],
  ]},
  { group: 'Inventory and lead time', items: [
    ['WIP (work in process)', 'Units waiting between steps. Auto mode uses the upstream batch size; Manual mode uses the value you enter.'],
    ['Lead time', 'Total time a unit spends in the process from raw material to shipping.'],
    ["Little's law", 'Lead time = WIP ÷ throughput. Used here to convert inventory into waiting days.'],
    ['Inventory (days of demand)', 'WIP ÷ daily demand. Shows how many days of stock sit in the line.'],
    ['PCE (Process Cycle Efficiency)', 'Value-added time ÷ total lead time × 100%. Shows the share of lead time that adds value. Below about 25% means most time is waiting.'],
    ['Push / pull', 'Push: make and send to the next step regardless of need. Pull: the next step signals when it needs parts.'],
    ['Kanban', 'A visual signal card or bin that authorises production or movement of parts in a pull system.'],
  ]},
  { group: 'Cost and people', items: [
    ['Operators', 'People assigned to a step. Used for labour hours and productivity.'],
    ['Productivity (units per labour-hour)', 'Demand ÷ total labour hours per day.'],
    ['Labour cost per unit', 'Labour rate × operators × shift hours, divided by demand, summed over steps.'],
  ]},
  { group: 'Improvement methods', items: [
    ['Kaizen', 'Continuous small improvement of a process.'],
    ['SMED', 'Single-Minute Exchange of Die: methods to cut changeover time to minutes or less.'],
    ['TPM', 'Total Productive Maintenance: maintenance done by operators to raise uptime.'],
    ['Balancing', 'Spreading work evenly across steps so none is much slower than the others.'],
  ]},
  { group: 'Diagram symbols', items: [
    ['Process box', 'One process step with its C/T, C/O, uptime, operators, yield, capacity and utilization.'],
    ['Inventory triangle', 'WIP waiting before the next step.'],
    ['Push arrow', 'Flow between steps where the product is pushed forward.'],
    ['Yellow outline', 'Marks the bottleneck step in the VSM diagram.'],
    ['Lead time ladder', 'Timeline showing waiting and processing time per step. Shows where lead time goes.'],
  ]},
];

export default function Terminology() {
  return (
    <div className="panel" style={{ margin: 14 }}>
      <h2>Terminology</h2>
      {TERMS.map((g) => (
        <section key={g.group} style={{ marginBottom: 16 }}>
          <h3>{g.group}</h3>
          <table className="compare-table">
            <thead>
              <tr>
                <th className="l" style={{ width: '28%' }}>Term</th>
                <th className="l">Explanation</th>
              </tr>
            </thead>
            <tbody>
              {g.items.map(([term, desc]) => (
                <tr key={term}>
                  <td className="l"><b>{term}</b></td>
                  <td className="l">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}

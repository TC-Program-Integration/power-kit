import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Chart } from "@ui";

interface FakeInstance {
  canvas: HTMLCanvasElement;
  config: {
    type: string;
    data: { labels: string[]; datasets: { label: string; backgroundColor: unknown }[] };
    options: Record<string, unknown>;
  };
  data: unknown;
  update: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
}

const mock = vi.hoisted(() => ({ instances: [] as unknown[] }));

vi.mock("chart.js", () => {
  /** A chart.js stand-in: jsdom has no canvas. */
  class FakeChart {
    static register = vi.fn();
    data: unknown;
    update = vi.fn();
    destroy = vi.fn();
    constructor(
      public canvas: HTMLCanvasElement,
      public config: { data: unknown },
    ) {
      this.data = config.data;
      mock.instances.push(this);
    }
  }
  const part = {};
  return {
    Chart: FakeChart,
    ArcElement: part,
    BarController: part,
    BarElement: part,
    CategoryScale: part,
    DoughnutController: part,
    Legend: part,
    LinearScale: part,
    LineController: part,
    LineElement: part,
    PieController: part,
    PointElement: part,
    Tooltip: part,
  };
});

const instances = () => mock.instances as FakeInstance[];
const labels = ["Red", "Blue"];
const datasets = [{ label: "Tasks", data: [3, 5] }];

describe("Chart", () => {
  beforeEach(() => {
    mock.instances.length = 0;
  });

  it("draws a chart.js chart on a labelled canvas, with the numbers in a table", () => {
    render(<Chart type="bar" ariaLabel="Tasks per team" labels={labels} datasets={datasets} title="Tasks" />);
    expect(screen.getByRole("img", { name: "Tasks per team" })).toBeInstanceOf(HTMLCanvasElement);
    expect(instances()).toHaveLength(1);
    expect(instances()[0].config.type).toBe("bar");
    expect(instances()[0].config.data.labels).toEqual(labels);
    expect(screen.getByRole("row", { name: /Blue 5/ })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Tasks" })).toBeInTheDocument();
  });

  it("colours a bar chart by series and a pie chart by slice, from the palette", () => {
    const { rerender } = render(<Chart type="bar" ariaLabel="x" labels={labels} datasets={datasets} />);
    expect(instances()[0].config.data.datasets[0].backgroundColor).toBe("#0f6cbd");
    rerender(<Chart type="pie" ariaLabel="x" labels={labels} datasets={datasets} />);
    expect(instances()[1].config.data.datasets[0].backgroundColor).toEqual(["#0f6cbd", "#107c10"]);
  });

  it("updates the numbers in place and rebuilds when the type changes", () => {
    const { rerender } = render(<Chart type="line" ariaLabel="x" labels={labels} datasets={datasets} />);
    const first = instances()[0];
    first.update.mockClear();
    rerender(<Chart type="line" ariaLabel="x" labels={labels} datasets={[{ label: "Tasks", data: [1, 2] }]} />);
    expect(instances()).toHaveLength(1);
    expect(first.update).toHaveBeenCalled();
    rerender(<Chart type="doughnut" ariaLabel="x" labels={labels} datasets={datasets} />);
    expect(first.destroy).toHaveBeenCalled();
    expect(instances()).toHaveLength(2);
  });

  it("destroys the chart on unmount and turns animation off for reduced motion", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    const { unmount } = render(<Chart type="bar" ariaLabel="x" labels={labels} datasets={datasets} stacked />);
    expect(instances()[0].config.options.animation).toBe(false);
    unmount();
    expect(instances()[0].destroy).toHaveBeenCalledOnce();
  });
});

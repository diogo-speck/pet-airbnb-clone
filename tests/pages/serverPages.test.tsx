import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { makeUser } from "../helpers/factories";
import { navigationState, redirectMock } from "../helpers/mocks";

const actions = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  getListings: vi.fn(),
  getFavoriteListings: vi.fn(),
  getListingById: vi.fn(),
  getReservations: vi.fn(),
}));

const petUi = vi.hoisted(() => ({
  homeClient: vi.fn(),
  petListingClient: vi.fn(),
}));

vi.mock("@/app/actions/getCurrentUser", () => ({
  default: actions.getCurrentUser,
}));
vi.mock("@/app/actions/getListings", () => ({ default: actions.getListings }));
vi.mock("@/app/actions/getFavoriteListings", () => ({
  default: actions.getFavoriteListings,
}));
vi.mock("@/app/actions/getListingById", () => ({
  default: actions.getListingById,
}));
vi.mock("@/app/actions/getReservations", () => ({
  default: actions.getReservations,
}));

vi.mock("@/app/components/pet/HomeClient", () => ({
  default: (props: Record<string, unknown>) => {
    petUi.homeClient(props);
    return (
      <div
        data-testid="home-client"
        data-q={String(props.q)}
        data-cat={String(props.cat)}
        data-pets={String(props.pets)}
        data-start={String(props.start)}
        data-end={String(props.end)}
      />
    );
  },
}));

vi.mock("@/app/listings/[listingId]/PetListingClient", () => ({
  default: (props: { listingId: string }) => {
    petUi.petListingClient(props);
    return <div data-testid="pet-listing" data-id={props.listingId} />;
  },
}));

vi.mock("@/app/components/Map", () => ({
  default: () => <div data-testid="map" />,
}));

vi.mock("react-date-range", () => ({
  DateRange: () => <div data-testid="date-range" />,
}));

beforeEach(() => {
  Object.values(actions).forEach((action) => action.mockReset());
  Object.values(petUi).forEach((action) => action.mockReset());
  actions.getCurrentUser.mockResolvedValue(makeUser());
});

describe("RootLayout", () => {
  it("wraps the app in the Portuguese chrome with both fonts", async () => {
    const RootLayout = (await import("@/app/layout")).default;

    const tree = RootLayout({
      children: <span>page body</span>,
    }) as ReactElement<{
      lang: string;
      className: string;
      children: ReactElement<{ className: string }>;
    }>;

    expect(tree.props.lang).toBe("pt-BR");
    expect(tree.props.className).toContain("nunito-font");
    expect(tree.props.className).toContain("fraunces-font");

    const children = tree.props.children as unknown as ReactElement<{
      className: string;
    }>[];
    const body = children.find((child) => child.type === "body")!;
    expect(body.props.className).toContain("bg-cream");
    expect(body.props.className).toContain("font-sans");
  });

  it("exports the HospedaPet metadata", async () => {
    const { metadata } = await import("@/app/layout");

    expect(metadata.title).toBe(
      "HospedaPet | Hospedagem pet com cara de casa",
    );
    expect(metadata.description).toContain("Encontre anfitriões verificados");
    // Ícone da pata (favicon/PWA) e manifesto instalável
    expect(metadata.manifest).toBe("/manifest.webmanifest");
    expect(JSON.stringify(metadata.icons)).toContain("/icons/icon.svg");
  });
});

describe("Home", () => {
  it("passes the search filters from the URL to the home client", async () => {
    navigationState.searchParams = new URLSearchParams({
      q: "Curitiba",
      cat: "quintal",
      pets: "2",
      start: "2026-12-23",
      end: "2026-12-26",
    });
    const Home = (await import("@/app/page")).default;

    render(<Home />);

    expect(screen.getByTestId("home-client")).toHaveAttribute(
      "data-q",
      "Curitiba",
    );
    expect(petUi.homeClient).toHaveBeenCalledWith({
      q: "Curitiba",
      cat: "quintal",
      pets: 2,
      start: "2026-12-23",
      end: "2026-12-26",
    });
  });

  it("falls back to defaults for unknown or inverted filters", async () => {
    navigationState.searchParams = new URLSearchParams({
      q: "Rio de Janeiro",
      cat: "spaceship",
      pets: "abc",
      start: "2026-12-26",
      end: "2026-12-23",
    });
    const Home = (await import("@/app/page")).default;

    render(<Home />);

    expect(petUi.homeClient).toHaveBeenCalledWith({
      q: "Rio de Janeiro",
      cat: "todos",
      pets: undefined,
      start: undefined,
      end: undefined,
    });
  });

  it("caps the pet count", async () => {
    navigationState.searchParams = new URLSearchParams({ pets: "99" });
    const Home = (await import("@/app/page")).default;

    render(<Home />);

    expect(petUi.homeClient).toHaveBeenCalledWith(
      expect.objectContaining({ pets: 6, cat: "todos", q: "" }),
    );
  });

  it("copes with missing search params", async () => {
    navigationState.searchParams = new URLSearchParams();
    const Home = (await import("@/app/page")).default;

    render(<Home />);

    expect(petUi.homeClient).toHaveBeenCalledWith({
      q: "",
      cat: "todos",
      pets: undefined,
      start: undefined,
      end: undefined,
    });
  });
});

describe("Loading", () => {
  it("renders the spinner", async () => {
    const Loading = (await import("@/app/loading")).default;

    const { container } = render(<Loading />);

    expect(container.querySelector("span")).toBeInTheDocument();
  });
});

describe("ErrorState", () => {
  it("shows a friendly message and logs the error", async () => {
    const ErrorState = (await import("@/app/error")).default;
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const error = new Error("kaboom");

    render(<ErrorState error={error} reset={vi.fn()} />);

    expect(
      screen.getByText("Ops, alguém mordeu o cabo da internet."),
    ).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(error);
    consoleError.mockRestore();
  });
});

describe("legacy routes", () => {
  it.each([
    ["@/app/favorites/page", "/favoritos"],
    ["@/app/properties/page", "/"],
    ["@/app/reservations/page", "/reservas"],
    ["@/app/trips/page", "/reservas"],
    ["@/app/viagens/page", "/reservas"],
  ])("%s redirects to %s", async (modulePath, target) => {
    const Page = (await import(modulePath)).default;

    expect(() => Page()).toThrow(`NEXT_REDIRECT:${target}`);
    expect(redirectMock).toHaveBeenCalledWith(target);
  });
});

describe("ListingPage", () => {
  it("renders the pet listing client for the requested id", async () => {
    const ListingPage = (await import("@/app/listings/[listingId]/page"))
      .default;

    render(
      await ListingPage({
        params: Promise.resolve({ listingId: "casa-vila-madalena" }),
      }),
    );

    expect(screen.getByTestId("pet-listing")).toHaveAttribute(
      "data-id",
      "casa-vila-madalena",
    );
    expect(petUi.petListingClient).toHaveBeenCalledWith({
      listingId: "casa-vila-madalena",
    });
  });

  it("falls back to an empty id when the param is missing", async () => {
    const ListingPage = (await import("@/app/listings/[listingId]/page"))
      .default;

    render(await ListingPage({ params: Promise.resolve({}) }));

    expect(petUi.petListingClient).toHaveBeenCalledWith({ listingId: "" });
  });
});

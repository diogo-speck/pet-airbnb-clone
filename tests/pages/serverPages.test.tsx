import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { makeListing, makeReservation, makeUser } from "../helpers/factories";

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

    const body = tree.props.children as ReactElement<{ className: string }>;
    expect(body.props.className).toContain("bg-cream");
    expect(body.props.className).toContain("font-sans");
  });

  it("exports the HospedaPet metadata", async () => {
    const { metadata } = await import("@/app/layout");

    expect(metadata).toEqual({
      title: "HospedaPet | Hospedagem pet com cara de casa",
      description:
        "Encontre anfitriões verificados para hospedar, cuidar e passear com o seu pet. Reserve em poucos toques no HospedaPet.",
    });
  });
});

describe("Home", () => {
  it("passes the search filters to the home client", async () => {
    const Home = (await import("@/app/page")).default;

    render(
      await Home({
        searchParams: Promise.resolve({
          q: "Curitiba",
          cat: "quintal",
          pets: "2",
          start: "2026-12-23",
          end: "2026-12-26",
        }),
      }),
    );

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
    const Home = (await import("@/app/page")).default;

    render(
      await Home({
        searchParams: Promise.resolve({
          q: ["Rio de Janeiro", "Salvador"],
          cat: "spaceship",
          pets: "abc",
          start: "2026-12-26",
          end: "2026-12-23",
        }),
      }),
    );

    expect(petUi.homeClient).toHaveBeenCalledWith({
      q: "Rio de Janeiro",
      cat: "todos",
      pets: undefined,
      start: undefined,
      end: undefined,
    });
  });

  it("caps the pet count", async () => {
    const Home = (await import("@/app/page")).default;

    render(
      await Home({
        searchParams: Promise.resolve({ pets: "99" }),
      }),
    );

    expect(petUi.homeClient).toHaveBeenCalledWith(
      expect.objectContaining({ pets: 6, cat: "todos", q: "" }),
    );
  });

  it("copes with missing search params", async () => {
    const Home = (await import("@/app/page")).default;

    render(
      await Home({
        searchParams: Promise.resolve(
          undefined as unknown as Record<string, string | string[] | undefined>,
        ),
      }),
    );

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

    render(<ErrorState error={error} />);

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(error);
    consoleError.mockRestore();
  });
});

describe("FavoritesPage", () => {
  it("nudges the visitor when there are no favorites", async () => {
    const FavoritesPage = (await import("@/app/favorites/page")).default;
    actions.getFavoriteListings.mockResolvedValue([]);

    render(await FavoritesPage());

    expect(screen.getByText("No Favorites found")).toBeInTheDocument();
  });

  it("lists the favorites", async () => {
    const FavoritesPage = (await import("@/app/favorites/page")).default;
    actions.getFavoriteListings.mockResolvedValue([makeListing()]);

    render(await FavoritesPage());

    expect(screen.getByText("Favorites")).toBeInTheDocument();
    expect(screen.getByAltText("Listing")).toBeInTheDocument();
  });
});

describe("PropertiesPage", () => {
  it("asks an anonymous visitor to sign in", async () => {
    const PropertiesPage = (await import("@/app/properties/page")).default;
    actions.getCurrentUser.mockResolvedValue(null);
    actions.getListings.mockResolvedValue([]);

    render(await PropertiesPage());

    expect(screen.getByText("Unauthenticated User")).toBeInTheDocument();
  });

  it("nudges a host with no properties", async () => {
    const PropertiesPage = (await import("@/app/properties/page")).default;
    actions.getListings.mockResolvedValue([]);

    render(await PropertiesPage());

    expect(screen.getByText("No Properties found")).toBeInTheDocument();
  });

  it("lists the properties", async () => {
    const PropertiesPage = (await import("@/app/properties/page")).default;
    actions.getListings.mockResolvedValue([makeListing()]);

    render(await PropertiesPage());

    expect(screen.getByText("Properties")).toBeInTheDocument();
    expect(actions.getListings).toHaveBeenCalledWith({ userId: "user-1" });
  });
});

describe("ReservationsPage", () => {
  it("asks an anonymous visitor to sign in", async () => {
    const ReservationsPage = (await import("@/app/reservations/page")).default;
    actions.getCurrentUser.mockResolvedValue(null);
    actions.getReservations.mockResolvedValue([]);

    render(await ReservationsPage());

    expect(screen.getByText("You must be signed in")).toBeInTheDocument();
  });

  it("nudges a host with no reservations", async () => {
    const ReservationsPage = (await import("@/app/reservations/page")).default;
    actions.getReservations.mockResolvedValue([]);

    render(await ReservationsPage());

    expect(screen.getByText("No reservations found")).toBeInTheDocument();
  });

  it("lists the reservations", async () => {
    const ReservationsPage = (await import("@/app/reservations/page")).default;
    actions.getReservations.mockResolvedValue([
      { ...makeReservation(), listing: makeListing() },
    ]);

    render(await ReservationsPage());

    expect(screen.getByText("Reservations")).toBeInTheDocument();
    expect(actions.getReservations).toHaveBeenCalledWith({
      authorId: "user-1",
    });
  });
});

describe("TripsPage", () => {
  it("asks an anonymous visitor to sign in", async () => {
    const TripsPage = (await import("@/app/trips/page")).default;
    actions.getCurrentUser.mockResolvedValue(null);
    actions.getReservations.mockResolvedValue([]);

    render(await TripsPage());

    expect(screen.getByText("Unauthenticated User")).toBeInTheDocument();
  });

  it("nudges a guest with no trips", async () => {
    const TripsPage = (await import("@/app/trips/page")).default;
    actions.getReservations.mockResolvedValue([]);

    render(await TripsPage());

    expect(screen.getByText("No Trips found")).toBeInTheDocument();
  });

  it("lists the trips", async () => {
    const TripsPage = (await import("@/app/trips/page")).default;
    actions.getReservations.mockResolvedValue([
      { ...makeReservation(), listing: makeListing() },
    ]);

    render(await TripsPage());

    expect(screen.getByText("Trips")).toBeInTheDocument();
    expect(actions.getReservations).toHaveBeenCalledWith({ userId: "user-1" });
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

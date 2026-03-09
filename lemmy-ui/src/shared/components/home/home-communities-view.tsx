import { numToSI } from "@utils/helpers";
import { Component } from "inferno";
import { Link } from "inferno-router";
import {
  CommunityView,
  ListCommunitiesResponse,
  SortType,
  ListingType,
} from "lemmy-js-client";
import { communityLimit } from "../../config";
import { I18NextService } from "../../services";
import { HttpService, RequestState } from "../../services/HttpService";
import { Paginator } from "../common/paginator";
import { Icon } from "../common/icon";
import { SortSelect } from "../common/sort-select";
import { ListingTypeSelect } from "../common/listing-type-select";

interface HomeCommunityViewState {
  listCommunitiesResponse: RequestState<ListCommunitiesResponse>;
  sort: SortType;
  listingType: ListingType;
  page: number;
}

interface HomeCommunityViewProps {
  siteRes: any;
}

export class HomeCommunityView extends Component<
  HomeCommunityViewProps,
  HomeCommunityViewState
> {
  state: HomeCommunityViewState = {
    listCommunitiesResponse: { state: "loading" },
    sort: "TopMonth",
    listingType: "Local",
    page: 1,
  };

  async componentDidMount() {
    await this.fetchCommunities();
  }

  async fetchCommunities() {
    const { sort, listingType, page } = this.state;
    const res = await HttpService.client.listCommunities({
      sort: sort,
      type_: listingType,
      limit: communityLimit,
      page,
    });
    this.setState({ listCommunitiesResponse: res });
  }

  handleSortChange = (sort: SortType) => {
    this.setState({ sort, page: 1 }, () => this.fetchCommunities());
  };

  handleListingTypeChange = (listingType: ListingType) => {
    this.setState({ listingType, page: 1 }, () => this.fetchCommunities());
  };

  handlePageChange = (page: number) => {
    this.setState({ page }, () => this.fetchCommunities());
  };

  render() {
    const { listCommunitiesResponse, sort, listingType } = this.state;

    return (
      <div className="home-communities-view">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h2 className="h5 mb-0">{I18NextService.i18n.t("explore_communities")}</h2>
          <Link to="/communities" className="btn btn-sm btn-outline-secondary">
            {I18NextService.i18n.t("see_all")} →
          </Link>
        </div>

        <div className="row align-items-center mb-3 g-3">
          <div className="col-auto">
            <ListingTypeSelect
              type_={listingType}
              showLocal
              showAll
              onChange={this.handleListingTypeChange}
            />
          </div>
          <div className="col-auto">
            <SortSelect sort={sort} onChange={this.handleSortChange} />
          </div>
        </div>

        {listCommunitiesResponse.state === "loading" && (
          <div className="text-center py-5">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )}

        {listCommunitiesResponse.state === "success" && (
          <>
            <div className="community-cards-grid">
              {listCommunitiesResponse.data.communities.map(cv =>
                this.CommunityCard({ communityView: cv })
              )}
            </div>

            <div className="mt-4">
              <Paginator
                page={this.state.page}
                onChange={this.handlePageChange}
                nextDisabled={
                  listCommunitiesResponse.data.communities.length < communityLimit
                }
              />
            </div>
          </>
        )}
      </div>
    );
  }

  private CommunityCard = ({ communityView }: { communityView: CommunityView }) => {
    const { community, counts } = communityView;
    const local = community.local === null ? true : community.local;
    const serverPart = !local ? `@${community.actor_id.split("/")[2]} ` : "";

    return (
      <Link
        to={`/c/${community.name}`}
        className="community-card card h-100 text-decoration-none text-body transition-all"
        style="cursor: pointer;"
      >
        <div className="card-body d-flex flex-column">
          <div className="d-flex align-items-start mb-2">
            <div className="flex-grow-1">
              <h6 className="card-title mb-1 fw-semibold text-truncate">
                {community.title || community.name}
              </h6>
              <small className="text-muted">
                {serverPart}c/{community.name}
              </small>
            </div>
            {community.nsfw && (
              <span className="badge bg-danger ms-2 flex-shrink-0">NSFW</span>
            )}
          </div>

          <div className="d-flex gap-2 mb-2 flex-wrap small text-muted">
            <span>👥 {numToSI(counts.subscribers)}</span>
            <span>📊 {numToSI(counts.users_active_month)}/mo</span>
          </div>

          <div className="community-card-hover-arrow">
            <Icon icon="chevron-right" classes="text-muted" />
          </div>
        </div>
      </Link>
    );
  };
}

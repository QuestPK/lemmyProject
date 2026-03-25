import { numToSI } from "@utils/helpers";
import { Component } from "inferno";
import { Link } from "inferno-router";
import {
  CommunityView,
  ListCommunitiesResponse,
  SortType,
  ListingType,
  GetPostsResponse,
} from "lemmy-js-client";
import { communityLimit, fetchLimit } from "../../config";
import { I18NextService } from "../../services";
import { HttpService, RequestState } from "../../services/HttpService";
import { Paginator } from "../common/paginator";
import { Icon } from "../common/icon";
import { SortSelect } from "../common/sort-select";
import { ListingTypeSelect } from "../common/listing-type-select";
import { PictrsImage } from "../common/pictrs-image";

interface HomeCommunityViewState {
  listCommunitiesResponse: RequestState<ListCommunitiesResponse>;
  sort: SortType;
  listingType: ListingType;
  page: number;
  communityPosts: Map<number, RequestState<GetPostsResponse>>;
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
    communityPosts: new Map(),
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

    // Fetch posts for each community
    if (res.state === "success") {
      res.data.communities
        .filter(cv => !cv.community.hidden)
        .forEach(cv => {
        this.fetchCommunityPosts(cv.community.name);
        });
    }
  }

  async fetchCommunityPosts(communityName: string) {
    const res = await HttpService.client.getPosts({
      community_name: communityName,
      sort: "New",
      limit: 3,
      type_: "All",
    });

    // Find community id from the community list
    if (
      this.state.listCommunitiesResponse.state === "success"
    ) {
      const community = this.state.listCommunitiesResponse.data.communities.find(
        cv => cv.community.name === communityName
      );
      if (community) {
        this.setState(s => {
          const newPosts = new Map(s.communityPosts);
          newPosts.set(community.community.id, res);
          return { communityPosts: newPosts };
        });
      }
    }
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
        <div className="d-flex align-items-start justify-content-between mb-3">
          <div>
            <h4 className="d-flex align-items-center gap-2 mb-1 poppins-bold">
              <Icon icon="compass" classes="" />
              {I18NextService.i18n.t("explore")}
            </h4>
            <p className="text-muted small mb-0 ">{I18NextService.i18n.t("browse_and_discover")}</p>
          </div>
          <Link to="/communities" className="btn btn-sm btn-outline-secondary flex-shrink-0">
            {I18NextService.i18n.t("see_all")} →
          </Link>
        </div>

        <div className="row align-items-center mb-3 g-3">
          <div className="col-auto">
            <ListingTypeSelect
              type_={listingType}
              showLocal
              showSubscribed={false}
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
              <span className="visually-hidden">{I18NextService.i18n.t("loading")}</span>
            </div>
          </div>
        )}

        {listCommunitiesResponse.state === "success" && (
          <>
            <div className="community-cards-grid">
              {listCommunitiesResponse.data.communities
                .filter(cv => !cv.community.hidden)
                .map(cv =>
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
    const posts = this.state.communityPosts.get(community.id);

    return (
      <Link
        to={`/c/${community.name}`}
        className="community-card card h-100 text-decoration-none text-body transition-all d-flex flex-column"
        style="cursor: pointer; overflow: hidden;"
      >
        {/* Banner */}
        {community.banner && (
          <div className="community-card-banner">
            <PictrsImage src={community.banner} alt="" banner />
          </div>
        )}

        <div className="card-body d-flex flex-column flex-grow-1">
          {/* Header with icon, title, and NSFW badge */}
          <div className="d-flex align-items-center mb-2 gap-2">
            {community.icon && (
              <div className="community-card-icon">
                <PictrsImage src={community.icon} alt="" icon />
              </div>
            )}
            <div style="flex: 1; min-width: 0;">
              <h6 className="card-title mb-0 fw-semibold text-truncate poppins-bold">
                {community.title || community.name}
              </h6>
              <small className="text-muted d-block text-truncate poppins-extralight">
                {serverPart}c/{community.name}
              </small>
            </div>
            {community.nsfw && (
              <span className="badge bg-danger ms-auto flex-shrink-0">{I18NextService.i18n.t("nsfw")}</span>
            )}
          </div>

          {/* Stats */}
          <div className="d-flex gap-3 mb-2 flex-wrap small text-muted border-top border-bottom py-2">
            <span className="d-flex align-items-center gap-1">
              <Icon icon="users" classes="icon-inline" />
              {numToSI(counts.subscribers)}
            </span>
            <span className="d-flex align-items-center gap-1">
              <Icon icon="activity" classes="icon-inline" />
              {numToSI(counts.users_active_month)}
            </span>
            <span className="d-flex align-items-center gap-1">
              <Icon icon="file-text" classes="icon-inline" />
              {numToSI(counts.posts)}
            </span>
            <span className="d-flex align-items-center gap-1">
              <Icon icon="message-square" classes="icon-inline" />
              {numToSI(counts.comments)}
            </span>
          </div>

          {/* Description */}
          {community.description && (
            <p className="small text-muted mb-2 poppins-extralight" style="line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
              {community.description}
            </p>
          )}

          {/* Recent Posts */}
          {posts?.state === "success" && posts.data.posts.length > 0 && (
            <div className="mt-auto pt-1">
              <div className="small fw-semibold mb-1" style="color: var(--bs-secondary);">
                {I18NextService.i18n.t("recent_posts")}
              </div>
              <div className="d-flex flex-column gap-1">
                {posts.data.posts.slice(0, 3).map(post => (
                  <div
                    key={post.post.id}
                    className="small text-truncate"
                    style="border-left: 2px solid var(--bs-secondary); padding-left: 6px; color: var(--bs-secondary); line-height: 1.3;"
                  >
                    {post.post.name}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hover arrow */}
          <div className="community-card-hover-arrow mt-auto pt-2">
            <Icon icon="chevron-right" classes="text-muted" />
          </div>
        </div>
      </Link>
    );
  };
}

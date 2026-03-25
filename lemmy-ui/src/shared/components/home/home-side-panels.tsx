import { numToSI } from "@utils/helpers";
import { Component } from "inferno";
import { Link } from "inferno-router";
import {
  CommunityView,
  GetPostsResponse,
  ListCommunitiesResponse,
  PostView,
} from "lemmy-js-client";
import { I18NextService } from "../../services";
import { RequestState } from "../../services/HttpService";
import { CommunityLink } from "../community/community-link";
import { PersonListing } from "../person/person-listing";

interface HomeSidePanelsProps {
  topCommunitiesRes: RequestState<ListCommunitiesResponse>;
  topPostsRes: RequestState<GetPostsResponse>;
}

function uniqueContributors(posts: PostView[]): PostView[] {
  const seen = new Set<number>();
  const out: PostView[] = [];
  for (const pv of posts) {
    if (!seen.has(pv.creator.id)) {
      seen.add(pv.creator.id);
      out.push(pv);
    }
    if (out.length >= 5) break;
  }
  return out;
}

export class HomeSidePanels extends Component<HomeSidePanelsProps, Record<string, never>> {
  constructor(props: any, context: any) {
    super(props, context);
  }

  render() {
    return (
      <>
        {this.topCommunitiesPanel()}
        {this.topPostsPanel()}
        {this.topContributorsPanel()}
      </>
    );
  }

  topCommunitiesPanel() {
    const { topCommunitiesRes } = this.props;
    if (topCommunitiesRes.state !== "success") return null;

    const communities: CommunityView[] = topCommunitiesRes.data.communities
      .filter(cv => !cv.community.hidden)
      .slice(0, 5);
    if (communities.length === 0) return null;

    return (
      <section className="card border-secondary mb-3 home-side-panel">
        <div className="card-header py-2">
          <div className="d-flex align-items-center justify-content-between">
            <h6 className="mb-0 fw-bold text-uppercase small poppins-bold">
              {I18NextService.i18n.t("top_communities")}
            </h6>
            <Link to="/communities" className="small text-muted text-decoration-none ms-3 flex-shrink-0">
              {I18NextService.i18n.t("explore")} →
            </Link>
          </div>
        </div>
        <div className="card-body p-0">
          {communities.map((cv, i) => (
            <div
              key={cv.community.id}
              className="d-flex align-items-center px-3 py-2 side-panel-row"
            >
              <span
                className="side-panel-rank text-muted small fw-bold me-2 flex-shrink-0"
              >
                {i + 1}
              </span>
              <div className="flex-grow-1 overflow-hidden">
                <div className="d-block">
                  <CommunityLink community={cv.community} />
                </div>
                <div className="small text-muted poppins-extralight">
                  {numToSI(cv.counts.subscribers)}{" "}
                  {I18NextService.i18n.t("subscribers_stat")}
                  {" · "}
                  {numToSI(cv.counts.users_active_month)} {I18NextService.i18n.t("active_per_month")}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  topPostsPanel() {
    const { topPostsRes } = this.props;
    if (topPostsRes.state !== "success") return null;

    const posts = topPostsRes.data.posts.slice(0, 5);
    if (posts.length === 0) return null;

    return (
      <section className="card border-secondary mb-3 home-side-panel">
        <div className="card-header py-2">
          <h6 className="mb-0 fw-bold text-uppercase small poppins-bold">
            {I18NextService.i18n.t("top_posts")}
          </h6>
        </div>
        <div className="card-body p-0">
          {posts.map((pv, i) => (
            <div
              key={pv.post.id}
              className="d-flex align-items-start px-3 py-2 side-panel-row"
            >
              <span className="side-panel-rank text-muted small fw-bold me-2 flex-shrink-0 mt-1">
                {i + 1}
              </span>
              <div className="overflow-hidden flex-grow-1">
                <Link
                  to={`/post/${pv.post.id}`}
                  className="text-body text-decoration-none small fw-semibold side-panel-post-title"
                >
                  {pv.post.name}
                </Link>
                <div className="d-flex align-items-center gap-1 mt-1 flex-wrap">
                  <CommunityLink
                    community={pv.community}
                    muted
                  />
                  <span className="text-muted" style="font-size:0.7rem;">·</span>
                  <span className="text-muted" style="font-size:0.7rem;">↑{numToSI(pv.counts.score)}</span>
                  <span className="text-muted" style="font-size:0.7rem;">·</span>
                  <span className="text-muted" style="font-size:0.7rem;">💬{numToSI(pv.counts.comments)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  topContributorsPanel() {
    const { topPostsRes } = this.props;
    if (topPostsRes.state !== "success") return null;

    const contributors = uniqueContributors(topPostsRes.data.posts);
    if (contributors.length === 0) return null;

    return (
      <section className="card border-secondary mb-3 home-side-panel">
        <div className="card-header py-2">
          <h6 className="mb-0 fw-bold text-uppercase small poppins-bold">
            {I18NextService.i18n.t("top_contributors")}
          </h6>
        </div>
        <div className="card-body p-0">
          {contributors.map((pv, i) => (
            <div
              key={pv.creator.id}
              className="d-flex align-items-center px-3 py-2 side-panel-row"
            >
              <span className="side-panel-rank text-muted small fw-bold me-2 flex-shrink-0">
                {i + 1}
              </span>
              <PersonListing person={pv.creator} />
            </div>
          ))}
        </div>
      </section>
    );
  }
}

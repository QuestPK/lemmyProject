import { Component, InfernoNode, linkEvent } from "inferno";
import { T } from "inferno-i18next-dess";
import {
  ApproveRegistrationApplication,
  RegistrationApplicationView,
} from "lemmy-js-client";
import { mdToHtml } from "../../markdown";
import { I18NextService } from "../../services";
import { PersonListing } from "../person/person-listing";
import { Spinner } from "./icon";
import { MarkdownTextArea } from "./markdown-textarea";
import { MomentTime } from "./moment-time";

interface RegistrationApplicationProps {
  application: RegistrationApplicationView;
  onApproveApplication(form: ApproveRegistrationApplication): void;
}

interface RegistrationApplicationState {
  denyReason?: string;
  denyExpanded: boolean;
  approveLoading: boolean;
  denyLoading: boolean;
}

export class RegistrationApplication extends Component<
  RegistrationApplicationProps,
  RegistrationApplicationState
> {
  state: RegistrationApplicationState = {
    denyReason: this.props.application.registration_application.deny_reason,
    denyExpanded: false,
    approveLoading: false,
    denyLoading: false,
  };

  constructor(props: any, context: any) {
    super(props, context);
    this.handleDenyReasonChange = this.handleDenyReasonChange.bind(this);
  }
  componentWillReceiveProps(
    nextProps: Readonly<
      { children?: InfernoNode } & RegistrationApplicationProps
    >,
  ): void {
    if (this.props !== nextProps) {
      this.setState({
        denyExpanded: false,
        approveLoading: false,
        denyLoading: false,
      });
    }
  }

  parseAsiasta(answer: string): {
    registrationId: string | null;
    proofUrl: string | null;
    freeText: string | null;
  } {
    // Parse the structured answer composed by signup.tsx
    // Format:
    //   **AsiaSTA Registration ID:** <id>
    //   **Proof:** ![proof](<url>)
    //
    //   <optional free text>
    const idMatch = answer.match(/\*\*AsiaSTA Registration ID:\*\*\s*(.+)/);
    const proofMatch = answer.match(/\*\*Proof:\*\*\s*!\[proof\]\(([^)]+)\)/);
    // Free text starts after the structured block (two newlines after proof line, or after ID line)
    const freeTextMatch = answer.match(
      /(?:\*\*Proof:\*\*[^\n]*|(?:\*\*AsiaSTA Registration ID:\*\*[^\n]*))\n\n([\s\S]+)/,
    );
    return {
      registrationId: idMatch ? idMatch[1].trim() : null,
      proofUrl: proofMatch ? proofMatch[1].trim() : null,
      freeText: freeTextMatch ? freeTextMatch[1].trim() : null,
    };
  }

  render() {
    const a = this.props.application;
    const ra = this.props.application.registration_application;
    const accepted = a.creator_local_user.accepted_application;

    console.log("[RegistrationApplication] ra.answer raw:", JSON.stringify(ra.answer));
    const asiasta = ra.answer ? this.parseAsiasta(ra.answer) : null;
    console.log("[RegistrationApplication] parsed asiasta:", JSON.stringify(asiasta));
    const isAsiasta = asiasta && asiasta.registrationId !== null;
    const isImageUrl = (url: string) =>
      /\.(jpe?g|png|gif|webp|bmp|svg)(\?.*)?$/i.test(url) ||
      /\/pictrs\/image\//i.test(url);

    return (
      <div className="registration-application">
        <div className="mb-2">
          <small className="text-muted">
            {I18NextService.i18n.t("applicant")}
          </small>
          <div>
            <PersonListing person={a.creator} />
          </div>
        </div>
        <div className="mb-2">
          <small className="text-muted">
            {I18NextService.i18n.t("created")}
          </small>
          <div>
            <MomentTime showAgo published={ra.published} />
          </div>
        </div>

        {isAsiasta ? (
          <>
            <div className="mb-2">
              <small className="text-muted">AsiaSTA Registration ID</small>
              <div>
                <strong>{asiasta.registrationId}</strong>
              </div>
            </div>
            {asiasta.proofUrl && (
              <div className="mb-2">
                <small className="text-muted">Registration Proof</small>
                <div>
                  {isImageUrl(asiasta.proofUrl) ? (
                    <a
                      href={asiasta.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={asiasta.proofUrl}
                        alt="Registration proof"
                        style="max-width: 100%; max-height: 40vh; border-radius: 4px;"
                      />
                    </a>
                  ) : (
                    <a
                      href={asiasta.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View proof document
                    </a>
                  )}
                </div>
              </div>
            )}
            {asiasta.freeText && (
              <div className="mb-2">
                <small className="text-muted">
                  {I18NextService.i18n.t("answer")}
                </small>
                <div
                  className="md-div"
                  dangerouslySetInnerHTML={mdToHtml(asiasta.freeText, () =>
                    this.forceUpdate(),
                  )}
                />
              </div>
            )}
          </>
        ) : (
          <div className="mb-2">
            <small className="text-muted">
              {I18NextService.i18n.t("answer")}
            </small>
            <div
              className="md-div"
              dangerouslySetInnerHTML={mdToHtml(ra.answer, () =>
                this.forceUpdate(),
              )}
            />
          </div>
        )}
        {a.creator_local_user.email && (
          <div className="mb-2">
            <small className="text-muted">
              {I18NextService.i18n.t("email")}
            </small>
            <div>
              <a href={`mailto:${a.creator_local_user.email}`}>
                {a.creator_local_user.email}
              </a>
            </div>
          </div>
        )}

        {a.admin && (
          <div>
            {accepted ? (
              <T i18nKey="approved_by">
                #
                <PersonListing person={a.admin} />
              </T>
            ) : (
              <div>
                <T i18nKey="denied_by">
                  #
                  <PersonListing person={a.admin} />
                </T>
                {ra.deny_reason && (
                  <div>
                    {I18NextService.i18n.t("deny_reason")}:{" "}
                    <div
                      className="md-div d-inline-flex"
                      dangerouslySetInnerHTML={mdToHtml(ra.deny_reason, () =>
                        this.forceUpdate(),
                      )}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {this.state.denyExpanded && (
          <div className="mb-3">
            <label className="form-label mb-2">
              {I18NextService.i18n.t("enter_reason_for_denial")}
            </label>
            <MarkdownTextArea
              initialContent={this.state.denyReason}
              onContentChange={this.handleDenyReasonChange}
              hideNavigationWarnings
              allLanguages={[]}
              siteLanguages={[]}
            />
          </div>
        )}
        {(!ra.admin_id || (ra.admin_id && !accepted)) && (
          <button
            className="btn btn-success me-2 my-2"
            onClick={linkEvent(this, this.handleApprove)}
            aria-label={I18NextService.i18n.t("approve")}
          >
            {this.state.approveLoading ? (
              <Spinner />
            ) : (
              I18NextService.i18n.t("approve")
            )}
          </button>
        )}
        {(!ra.admin_id || (ra.admin_id && accepted)) && (
          <button
            className="btn btn-danger me-2"
            onClick={linkEvent(this, this.handleDeny)}
            aria-label={I18NextService.i18n.t("deny")}
          >
            {this.state.denyLoading ? (
              <Spinner />
            ) : (
              I18NextService.i18n.t("deny")
            )}
          </button>
        )}
      </div>
    );
  }

  handleApprove(i: RegistrationApplication) {
    i.setState({ denyExpanded: false, approveLoading: true });
    i.props.onApproveApplication({
      id: i.props.application.registration_application.id,
      approve: true,
    });
  }

  handleDeny(i: RegistrationApplication) {
    if (i.state.denyExpanded) {
      i.setState({ denyExpanded: false, denyLoading: true });
      i.props.onApproveApplication({
        id: i.props.application.registration_application.id,
        approve: false,
        deny_reason: i.state.denyReason,
      });
    } else {
      i.setState({ denyExpanded: true });
    }
  }

  handleDenyReasonChange(val: string) {
    this.setState({ denyReason: val });
  }
}

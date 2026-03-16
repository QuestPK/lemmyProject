import { Component, RefObject, createRef } from "inferno";
import { getEmojiMart } from "../../markdown";

interface EmojiMartProps {
  onEmojiClick?(val: any): any;
  pickerOptions: any;
}

export class EmojiMart extends Component<EmojiMartProps> {
  div: RefObject<HTMLDivElement>;
  private remountTimer?: number;

  constructor(props: any, context: any) {
    super(props, context);

    this.div = createRef();

    this.handleEmojiClick = this.handleEmojiClick.bind(this);
  }

  componentDidMount() {
    this.queueMount();
  }

  componentDidUpdate() {
    this.queueMount();
  }

  componentWillUnmount(): void {
    if (this.remountTimer !== undefined) {
      window.clearTimeout(this.remountTimer);
      this.remountTimer = undefined;
    }
  }

  private queueMount() {
    if (this.remountTimer !== undefined) {
      window.clearTimeout(this.remountTimer);
    }
    // Defer remount to collapse rapid state changes into one picker refresh.
    this.remountTimer = window.setTimeout(() => {
      this.mountPicker();
      this.remountTimer = undefined;
    }, 0);
  }

  private mountPicker() {
    const host = this.div.current;
    if (!host) return;

    try {
      host.replaceChildren();
      const picker = getEmojiMart(
        this.handleEmojiClick,
        this.props.pickerOptions,
      ) as any;
      if (!picker) return;

      if (picker?.style) {
        picker.style.width = "100%";
        picker.style.maxWidth = "100%";
      }
      host.appendChild(picker);
    } catch (err) {
      console.error("[EmojiMart] Failed to mount picker", err);
    }
  }

  render() {
    return <div id="emoji-picker" ref={this.div} style={{ width: "100%" }} />;
  }

  handleEmojiClick(e: any) {
    this.props.onEmojiClick?.(e);
  }
}

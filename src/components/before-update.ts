import { Component } from "react";

/**
 * Calls back before React changes the DOM, while the scroll position still shows what the user did.
 * By the time layout effects run, new or resized content may already have moved it.
 */
export class BeforeUpdate extends Component<{ run: () => void }> {
  getSnapshotBeforeUpdate() {
    this.props.run();
    return null;
  }
  // React warns when this is missing next to getSnapshotBeforeUpdate.
  componentDidUpdate() {}
  render() {
    return null;
  }
}

# CWL Operation Bindings

Small, experimental execution extensions for [Common Workflow Language (CWL)](https://www.commonwl.org/).

CWL is an open standard for describing tools and workflows. A CWL [Operation](https://www.commonwl.org/v1.2/Workflow.html#Operation) describes what a process receives and returns, without specifying the executable implementation. This project connects Operations to executable code through CWL's existing requirement mechanism. The binding is defined for CWL v1.2 and later versions that retain the necessary Operation and extension mechanisms. The examples and reference checks use v1.2; support for a later version depends on the host.

The first binding runs an ECMAScript module in a dedicated browser module worker. The module may use WebAssembly internally. No product-specific SDK is required.

**Status:** experimental, independently developed, originally by Research Bricks and now maintained under Open CWL Extensions. This is not an official CWL extension or an approved standard. We intend to test it in real workflows before proposing it to the CWL community.

## A small example

`uppercase.cwl`:

```yaml
cwlVersion: v1.2
class: Operation

label: Convert to uppercase
doc: Convert text to uppercase letters.

$namespaces:
  binding: https://w3id.org/open-cwl-extensions/operation-bindings/#

requirements:
  binding:ECMAScriptModuleWorker:
    module: text.mjs
    export: uppercase

inputs:
  text: string

outputs:
  result: string
```

`text.mjs`:

```js
export function uppercase({ text }) {
  return { result: text.toUpperCase() };
}
```

The binding describes how the host loads the module and calls its named export. The input and output contracts remain ordinary CWL.

## Learn more

- [Specification](docs/index.md) — binding semantics, supported values, files and safety.
- [Documentation website](https://w3id.org/open-cwl-extensions/operation-bindings/) — published specification. The [W3ID registration](https://github.com/perma-id/w3id.org/pull/7492) is pending; the GitHub Pages deployment remains available in the meantime.
- [Examples](docs/examples/) — text and native File examples, plus a small browser demonstration.
- [Try the browser demo](https://w3id.org/open-cwl-extensions/operation-bindings/examples/demo.html) — a direct demonstration of the module-worker contract, not a general CWL runner.
- [CWL specification](https://www.commonwl.org/v1.2/) — the underlying standard.
- [CWL community](https://www.commonwl.org/community/) — upstream community and discussion.

This repository is independent of Agent Skills and any particular workflow application. It contains the binding specification and small examples, not a complete CWL execution engine.

## Development

Run the example checks with Node.js 22 or newer:

```sh
node --test tests/*.test.mjs
```

These checks exercise the example functions and native File behavior. A generic CWL parser, Schema Salad extension schema and runner conformance suite are future work. A stock CWL runner need not recognize or execute this requirement.

The documentation is published from `docs/` via GitHub Actions. To enable the first deployment, select **GitHub Actions** under the repository's **Settings → Pages → Build and deployment → Source**. The workflow also supports manual dispatch.

Feedback and experiments are welcome via [GitHub issues](https://github.com/open-cwl-extensions/cwl-operation-bindings/issues). Licensing and formal governance will be decided before a stable release.

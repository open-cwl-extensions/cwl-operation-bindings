---
layout: default
title: CWL Operation Bindings
---

# CWL Operation Bindings

**Experimental draft 0.1.** A small, independent extension to [Common Workflow Language (CWL)](https://www.commonwl.org/) for connecting abstract Operations to executable code. Initially developed by Research Bricks; not an official CWL standard.

[Source repository and issues](https://github.com/open-cwl-extensions/cwl-operation-bindings) · [CWL user guide](https://www.commonwl.org/user_guide/) · [Browser demonstration](examples/demo.html)

## What is CWL?

CWL describes the inputs and outputs of tools and how to connect them into workflows. A [CWL Operation](https://www.commonwl.org/v1.2/Workflow.html#Operation) describes the interface of a process without choosing its implementation. This extension supplies one such implementation mechanism, using CWL's existing [requirements mechanism](https://www.commonwl.org/v1.2/Workflow.html#Extensions_and_metadata). It does not introduce a new workflow format, data schema or packaging system.

## ECMAScriptModuleWorker

A small example is a function that converts text to uppercase.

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

The referenced ECMAScript module, `text.mjs`, exports the function:

```javascript
export function uppercase({ text }) {
  return { result: text.toUpperCase() };
}
```

[Download the CWL Operation](examples/uppercase.cwl) · [View the module](examples/text.mjs) · [File-based example](examples/uppercase-file.cwl)

### Identity and scope

The initial binding is **ECMAScriptModuleWorker**, identified by the following experimental namespace and class IRI:

- Namespace: `https://w3id.org/open-cwl-extensions/operation-bindings/#`
- Class: `https://w3id.org/open-cwl-extensions/operation-bindings/#ECMAScriptModuleWorker`

The prefix `binding` is a recommended local alias, not part of the class identity. The canonical namespace uses W3ID so that the identifier does not depend on the documentation's hosting location. The [W3ID registration](https://github.com/perma-id/w3id.org/pull/7492) has been submitted; until the redirect is live, the documentation remains available through this project's GitHub Pages deployment. The interface is still experimental. Earlier drafts used GitHub Pages namespaces; those are different IRIs, not aliases for this class. Update older CWL documents explicitly when migrating to the W3ID namespace. Incompatible future changes must use distinct class identifiers.

The rest of the document describes the draft execution contract using MUST, SHOULD and MAY in their conventional normative sense.

### Requirement declaration

This requirement applies to an `Operation` in CWL v1.2 or a later CWL version that retains compatible Operation and requirement-extension semantics. The CWL document MUST be valid under its declared version and applicable extension schemas. The host MUST support that CWL version and the binding. CWL v1.2 is the version used in the current examples and reference checks; compatibility with later versions is conditional, not guaranteed. It MUST appear in its `requirements`, not only in `hints`. A host that does not support it MUST reject execution rather than silently ignoring it. A standard CWL engine may reject the unfamiliar requirement during loading or validation.

| Field | Type | Meaning |
| --- | --- | --- |
| `class` | IRI | The class IRI above; implied by the CWL requirements map syntax. |
| `module` | string | Relative path to an ECMAScript module. |
| `export` | string | Name of a callable named export. |

Both `module` and `export` are required and nonempty. The fields MUST be literal strings, not CWL expressions. The module reference resolves relative to the CWL document containing the declaration, ignoring its fragment identifier, and MUST stay inside the supplied package or explicitly approved resource root. Absolute URLs, absolute filesystem paths, queries, fragments and escapes outside that root are not supported by this draft. Module dependencies must be available to the worker using standard module loading; the host must apply the same resource and security policy to dependencies.

No separate language or runtime selector is needed.

### Execution

1. Resolve the Operation using CWL's normal document and parameter semantics. Apply defaults, validate the inputs and reject unsupported required features.
2. Create a dedicated [module worker](https://html.spec.whatwg.org/multipage/workers.html) using the browser's standard Worker API (`type: "module"`). Load the module within that worker, not on the UI thread.
3. Resolve the named export. It MUST be callable. Invoke it with one object whose keys are the local CWL input parameter names and whose values follow the runtime mapping below.
4. Accept a returned object or a Promise resolving to that object. Its keys MUST be the declared local output names, with values satisfying the declared output contract.
5. Map runtime values back to CWL values and validate the outputs before forwarding them. Surface loading, execution and validation failures as process failures.

The host MUST reject ambiguous local parameter names, missing required values, unknown outputs and unsupported types or requirements. It SHOULD terminate the worker after completion or cancellation. The worker's messaging protocol is an implementation detail; this document specifies the module's callable interface, not a host-to-worker protocol.

### Runtime values

The binding reuses CWL's datatypes rather than introducing a new datamodel. The initial interoperable subset is intentionally small:

| CWL type | Value supplied to ECMAScript |
| --- | --- |
| `null` | `null` |
| `boolean` | Boolean |
| `string` | String |
| `int` | Number, within the signed 32-bit integer range |
| `long` | Number, only if exactly representable as a safe integer |
| `float`, `double` | Finite Number |
| `File` | Native browser [File](https://www.w3.org/TR/FileAPI/) |
| Array (including `File[]`) | Array of mapped values |
| Union (including optional `T?`) | Value mapped according to the matching supported branch |

The host MUST reject values it cannot represent faithfully. Complex CWL records, enums, Any, Directory and more advanced CWL features are not covered by this initial binding profile. They remain valid CWL concepts and may be supported by future revisions. Validation of the full CWL process is distinct from support for this runtime mapping.

### Files

For a supported CWL File input, the host resolves its actual contents and supplies a native `File` with its basename, bytes and known MIME type. A function returns a native `File` for a File output. The host manages the corresponding CWL File representation and storage (including any location, basename, format, size or other metadata that CWL requires).

CWL File objects and native browser File objects are not identical. A bare File value is supported in this draft; secondary files, directories, paths required by an implementation, custom format ontologies and stream semantics need further design. If a CWL declaration relies on information or a feature that the binding cannot preserve or validate, the host MUST fail explicitly instead of dropping it. Reported MIME types do not prove file contents. CWL's format constraints remain CWL format identifiers; this draft does not redefine them as MIME wildcards.

### WebAssembly and dependencies

The module may call WebAssembly, bundled JavaScript libraries or other permitted Web APIs. No additional declaration is needed merely because the implementation uses WebAssembly. A host must still reject any unsupported dependency or required capability. Access to the DOM, Node-specific APIs, network services or a particular GPU is not implied by this binding.

### Security

A Web Worker is a concurrency boundary, not a complete security sandbox. Only execute code that is trusted or subject to an appropriate isolation and capability policy. The host is responsible for controlling module/resource loading, network access, execution time, resource use and access to sensitive input data. Native files and bytes can be transferred through structured cloning without introducing a universal file wrapper. Local execution alone does not guarantee confidentiality or reproducibility.

## Validation and compatibility

CWL and [Schema Salad](https://www.commonwl.org/v1.2/SchemaSalad.html) define the underlying document and input/output contracts. The binding requires explicit recognition by the host. This draft specifies its fields and runtime behavior; an extended Schema Salad schema, full CWL validator integration and runner conformance suite are not yet provided. The browser demonstration exercises two fixed example operations, not general CWL parsing or orchestration.

## Project direction

We intend to evaluate this binding in real Research Bricks workflows, with local files and WebAssembly where useful. Once practical experience establishes the right contract, we can consider a stable specification, versioned releases and a proposal to the [CWL community](https://www.commonwl.org/community/). Other runtime bindings are deliberately out of scope until there is a concrete need.

This extension can be used without Agent Skills or Research Bricks. It is not affiliated with or endorsed by the upstream CWL project.

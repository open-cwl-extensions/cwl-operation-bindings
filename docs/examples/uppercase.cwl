cwlVersion: v1.2
class: Operation

label: Convert to uppercase
doc: Convert text to uppercase letters.

$namespaces:
  binding: https://open-cwl-extensions.github.io/cwl-operation-bindings/#

requirements:
  binding:ECMAScriptModuleWorker:
    module: text.mjs
    export: uppercase

inputs:
  text: string

outputs:
  result: string

cwlVersion: v1.2
class: Operation

label: Uppercase a text file
doc: Read a text file and return a new uppercase text file.

$namespaces:
  binding: https://open-cwl-extensions.github.io/cwl-operation-bindings/#

requirements:
  binding:ECMAScriptModuleWorker:
    module: text.mjs
    export: uppercaseFile

inputs:
  document: File

outputs:
  result: File

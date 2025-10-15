/**
 * @file ASN.1 (MIB) grammar for tree-sitter
 * @author Tim Danner <tim@danners.us>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "asn1",

  extras: ($) => [/\s/, $.comment],

  conflicts: ($) => [
    [$.symbol, $.identifier],
    [$.compliance_module]
  ],

  rules: {
    source_file: ($) => $.module_definition,

    comment: ($) =>
      token(
        choice(seq("--", /.*/), seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/")),
      ),

    module_identifier: ($) => /[A-Z][A-Za-z0-9]*(-[A-Za-z0-9]+)*/,

    module_definition: ($) =>
      seq(
        $.module_identifier,
        "DEFINITIONS",
        "::=",
        "BEGIN",
        $.module_body,
        "END",
      ),

    module_body: ($) =>
      seq(optional($.exports), optional($.imports), repeat1($.assignment)),

    symbol: ($) => /[A-Za-z][A-Za-z0-9_-]*/,
    identifier: ($) => /[A-Za-z][A-Za-z0-9_-]*/,
    number: ($) => /-?\d+/,
    string: ($) => /"([^"\\]|\\(.|\n))*"/,
    hex_string: ($) => /'[0-9A-Fa-f]*'[Hh]/,
    binary_string: ($) => /'[01]*'[Bb]/,

    exports: ($) =>
      choice(
        seq("EXPORTS", $.symbol, repeat(seq(",", $.symbol)), ";"),
        seq("EXPORTS", "ALL", ";"),
      ),

    imports: ($) =>
      seq(
        "IMPORTS",
        repeat($.symbols_from_module),

        ";",
      ),

    symbols_from_module: ($) =>
      seq($.symbol, repeat(seq(",", $.symbol)), "FROM", $.module_identifier),

    assignment: ($) =>
      choice(
        $.module_identity_assignment,
        $.module_compliance_assignment,
        $.object_group_assignment,
        $.notification_group_assignment,
        $.agent_capabilities_assignment,
        $.object_identity_assignment,
        $.object_identifier_assignment,
        $.object_type_assignment,
        $.notification_type_assignment,
        $.trap_type_assignment,
        $.textual_convention_definition,
        $.type_assignment,
      ),

    type_assignment: ($) => seq($.symbol, "::=", $.type),

    module_identity_assignment: ($) =>
      seq(
        $.identifier,
        "MODULE-IDENTITY",
        $._module_identity_clauses,
        "::=",
        $.object_identifier_value,
      ),

    module_compliance_assignment: ($) =>
      seq(
        $.identifier,
        "MODULE-COMPLIANCE",
        field("status", $.status_clause),
        field("description", $.description_clause),
        optional(field("reference", $.reference_clause)),
        repeat(choice(
          $.compliance_module,
          $.compliance_object
        )),
        "::=",
        $.object_identifier_value,
      ),

    compliance_module: ($) =>
      seq(
        "MODULE",
        optional($.module_identifier),
        repeat(choice(
          $.mandatory_groups_clause,
          $.compliance_group,
          $.compliance_object
        )),
      ),

    mandatory_groups_clause: ($) =>
      seq(
        "MANDATORY-GROUPS",
        "{",
        $.identifier,
        repeat(seq(",", $.identifier)),
        optional(","),
        "}",
      ),

    compliance_group: ($) =>
      seq(
        "GROUP",
        $.identifier,
        $.description_clause,
      ),

    compliance_object: ($) =>
      seq(
        "OBJECT",
        $.identifier,
        optional($.syntax_clause),
        optional($.write_syntax_clause),
        optional($.min_access_clause),
        $.description_clause,
      ),

    min_access_clause: ($) =>
      seq(
        "MIN-ACCESS",
        choice(
          "not-accessible",
          "accessible-for-notify",
          "read-only",
          "read-write",
          "read-create",
        ),
      ),

    object_group_assignment: ($) =>
      seq(
        $.identifier,
        "OBJECT-GROUP",
        $.objects_clause,
        field("status", $.status_clause),
        field("description", $.description_clause),
        optional(field("reference", $.reference_clause)),
        "::=",
        $.object_identifier_value,
      ),

    notification_group_assignment: ($) =>
      seq(
        $.identifier,
        "NOTIFICATION-GROUP",
        $.notifications_clause,
        field("status", $.status_clause),
        field("description", $.description_clause),
        optional(field("reference", $.reference_clause)),
        "::=",
        $.object_identifier_value,
      ),

    agent_capabilities_assignment: ($) =>
      seq(
        $.identifier,
        "AGENT-CAPABILITIES",
        $.product_release_clause,
        field("status", $.status_clause),
        field("description", $.description_clause),
        optional(field("reference", $.reference_clause)),
        $.supports_clause,
        $.includes_clause,
        repeat($.variation_clause),
        "::=",
        $.object_identifier_value,
      ),

    product_release_clause: ($) => seq("PRODUCT-RELEASE", $.string),

    supports_clause: ($) => seq("SUPPORTS", $.identifier),

    includes_clause: ($) =>
      seq(
        "INCLUDES",
        "{",
        $.identifier,
        repeat(seq(",", $.identifier)),
        optional(","),
        "}",
      ),

    variation_clause: ($) =>
      seq(
        "VARIATION",
        $.identifier,
        optional($.syntax_clause),
        optional($.write_syntax_clause),
        optional($.access_clause),
        $.description_clause,
      ),

    access_clause: ($) =>
      seq(
        "ACCESS",
        choice(
          "not-accessible",
          "accessible-for-notify",
          "read-only",
          "read-write",
          "read-create",
          "write-only",
        ),
      ),

    notifications_clause: ($) =>
      seq(
        "NOTIFICATIONS",
        "{",
        $.identifier,
        repeat(seq(",", $.identifier)),
        "}",
      ),

    object_identity_assignment: ($) =>
      seq(
        $.identifier,
        "OBJECT-IDENTITY",
        field("status", $.status_clause),
        field("description", $.description_clause),
        optional(field("reference", $.reference_clause)),
        "::=",
        $.object_identifier_value,
      ),

    object_identifier_assignment: ($) =>
      seq($.identifier, "OBJECT IDENTIFIER", "::=", $.object_identifier_value),

    object_type_assignment: ($) =>
      seq(
        $.identifier,
        "OBJECT-TYPE",
        $.object_type_clauses,
        "::=",
        $.object_identifier_value,
      ),

    notification_type_assignment: ($) =>
      seq(
        $.identifier,
        "NOTIFICATION-TYPE",
        $.notification_type_clauses,
        "::=",
        $.object_identifier_value,
      ),

    trap_type_assignment: ($) =>
      seq(
        $.identifier,
        "TRAP-TYPE",
        $.enterprise_clause,
        optional($.variables_clause),
        optional($.description_clause),
        "::=",
        $.number,
      ),

    enterprise_clause: ($) => seq("ENTERPRISE", $.identifier),
    
    variables_clause: ($) =>
      seq("VARIABLES", "{", $.identifier, repeat(seq(",", $.identifier)), "}"),

    notification_type_clauses: ($) =>
      seq(
        optional(field("objects", $.objects_clause)),
        field("status", $.status_clause),
        field("description", $.description_clause),
        optional(field("reference", $.reference_clause)),
      ),

    objects_clause: ($) =>
      seq("OBJECTS", "{", $.identifier, repeat(seq(",", $.identifier)), "}"),

    object_type_clauses: ($) =>
      seq(
        field("syntax", $.syntax_clause),
        optional(field("units", $.units_clause)),
        optional(field("max_access", $.max_access_clause)),
        field("status", $.status_clause),
        optional(field("description", $.description_clause)),
        optional(field("reference", $.reference_clause)),
        optional(field("index", $.index_clause)),
        optional(field("augments", $.augments_clause)),
        optional(field("defval", $.defval_clause)),
      ),

    units_clause: ($) => seq("UNITS", $.string),
    max_access_clause: ($) =>
      seq(
        choice("MAX-ACCESS", "ACCESS"),
        choice(
          "not-accessible",
          "accessible-for-notify",
          "read-only",
          "read-write",
          "read-create",
          "write-only",
        ),
      ),

    index_clause: ($) =>
      seq(
        "INDEX",
        "{",
        $.index_value,
        repeat(seq(",", $.index_value)),
        "}",
      ),

    index_value: ($) =>
      seq(optional("IMPLIED"), $.identifier),

    augments_clause: ($) =>
      seq("AUGMENTS", "{", $.identifier, "}"),

    defval_clause: ($) =>
      seq("DEFVAL", "{", $._defval_value, "}"),

    _defval_value: ($) =>
      choice(
        $.identifier,
        $.number,
        $.string,
        $.hex_string,
        $.binary_string,
        seq("{", repeat(seq($.identifier, optional(","))), "}"),
        seq("{", $.number, repeat($.number), "}")
      ),

    _module_identity_clauses: ($) =>
      seq(
        field("last_updated", $.last_updated_clause),
        field("organization", $.organization_clause),
        field("contact_info", $.contact_info_clause),
        field("description", $.description_clause),
        optional(field("revisions", $.revision_part)),
      ),

    last_updated_clause: ($) => seq("LAST-UPDATED", $.string),
    organization_clause: ($) => seq("ORGANIZATION", $.string),
    contact_info_clause: ($) => seq("CONTACT-INFO", $.string),
    description_clause: ($) => seq("DESCRIPTION", $.string),

    revision_part: ($) =>
      repeat1(
        seq(
          "REVISION",
          $.string, // This is the UTCTime
          "DESCRIPTION",
          $.string,
        ),
      ),

    object_identifier_value: ($) => seq("{", repeat1($._oid_component), "}"),

    _oid_component: ($) =>
      choice($.named_oid_component, $.identifier, $.number),

    named_oid_component: ($) =>
      seq(field("name", $.identifier), "(", field("value", $.number), ")"),

    textual_convention_definition: ($) =>
      seq(
        field("name", $.identifier),
        "::=",
        "TEXTUAL-CONVENTION",
        $.textual_convention_clauses,
      ),

    textual_convention_clauses: ($) =>
      seq(
        optional(field("display_hint", $.display_hint_clause)),
        field("status", $.status_clause),
        field("description", $.description_clause),
        optional(field("reference", $.reference_clause)),
        field("syntax", $.syntax_clause),
      ),

    display_hint_clause: ($) => seq("DISPLAY-HINT", $.string),
    status_clause: ($) =>
      seq("STATUS", choice("current", "deprecated", "obsolete", "mandatory", "optional")),
    reference_clause: ($) => seq("REFERENCE", $.string),

    syntax_clause: ($) => seq("SYNTAX", $.type),

    write_syntax_clause: ($) => seq("WRITE-SYNTAX", $.type),

    type: ($) =>
      choice(
        seq(
          $.basetype,
          optional(choice($.subtype_constraint, $.enum_constraint)),
        ),
        $.sequence_of_type,
        $.sequence_type,
      ),

    sequence_of_type: ($) => seq("SEQUENCE", "OF", $.identifier),

    sequence_type: ($) =>
      seq(
        "SEQUENCE",
        "{",
        optional(
          seq(
            $.sequence_field,
            repeat(seq(",", $.sequence_field)),
            optional(","),
          ),
        ),
        "}",
      ),

    sequence_field: ($) =>
      seq(
        field("name", $.identifier),
        field(
          "type",
          seq(
            $.basetype,
            optional(choice($.subtype_constraint, $.enum_constraint)),
          ),
        ),
      ),

    basetype: ($) =>
      choice(
        "INTEGER",
        "OCTET STRING",
        "OBJECT IDENTIFIER",
        "BITS",
        $.identifier,
      ),

    subtype_constraint: ($) => /\([^()]*(\([^()]*\)[^()]*)*\)/,

    enum_constraint: ($) =>
      seq(
        "{",
        optional(
          seq($.named_number, repeat(seq(optional(","), $.named_number)), optional(",")),
        ),
        "}",
      ),

    named_number: ($) =>
      seq(field("name", $.identifier), "(", field("value", $.number), ")"),
  },
});

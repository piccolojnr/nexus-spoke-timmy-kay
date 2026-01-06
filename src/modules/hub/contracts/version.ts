/**
 * Hub Contract Version
 * 
 * Defines the current version of the contract between Spoke and Hub.
 * 
 * RULES:
 * - Contract version is included in outbound requests
 * - Breaking changes require a new version
 * - Old versions remain readable
 */

export const HUB_CONTRACT_VERSION = "v1";

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract CredChain is ERC721, ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    struct Credential {
        address creator;
        bool isVerified;
        string metadataURI;
        address[] allowedVerifiers;
        mapping(address => bool) hasVerified;
        uint256 approvalCount;
    }

    mapping(uint256 => Credential) private _credentials;
    mapping(address => uint256[]) private _userCredentials;

    event CredentialCreated(uint256 indexed tokenId, address indexed creator, string metadataURI);
    event CredentialVerified(uint256 indexed tokenId, address indexed verifier);

    constructor() ERC721("CredChain", "CRED") Ownable(msg.sender) {}

    function createCredential(string memory metadataURI, address[] memory verifiers) public returns (uint256) {
        require(verifiers.length > 0, "At least one verifier required");

        uint256 tokenId = _nextTokenId++;

        Credential storage newCred = _credentials[tokenId];
        newCred.creator = msg.sender;
        newCred.isVerified = false;
        newCred.metadataURI = metadataURI;
        newCred.allowedVerifiers = verifiers;
        newCred.approvalCount = 0;

        _userCredentials[msg.sender].push(tokenId);

        emit CredentialCreated(tokenId, msg.sender, metadataURI);
        return tokenId;
    }

    function verifyCredential(uint256 tokenId) public {
        Credential storage cred = _credentials[tokenId];
        require(!cred.isVerified, "Already verified");

        bool isAllowed = false;
        for (uint i = 0; i < cred.allowedVerifiers.length; i++) {
            if (cred.allowedVerifiers[i] == msg.sender) {
                isAllowed = true;
                break;
            }
        }
        require(isAllowed, "Not an authorized verifier");
        require(!cred.hasVerified[msg.sender], "Already verified by this address");

        cred.hasVerified[msg.sender] = true;
        cred.approvalCount++;

        // For MVP, 1 approval is enough to mint
        if (cred.approvalCount >= 1) {
            cred.isVerified = true;
            _safeMint(cred.creator, tokenId);
            _setTokenURI(tokenId, cred.metadataURI);
        }

        emit CredentialVerified(tokenId, msg.sender);
    }

    function getCredential(uint256 tokenId) public view returns (
        address creator,
        bool isVerified,
        string memory metadataURI,
        address[] memory allowedVerifiers,
        uint256 approvalCount
    ) {
        Credential storage cred = _credentials[tokenId];
        return (
            cred.creator,
            cred.isVerified,
            cred.metadataURI,
            cred.allowedVerifiers,
            cred.approvalCount
        );
    }

    function getUserCredentials(address user) public view returns (uint256[] memory) {
        return _userCredentials[user];
    }

    // The following functions are overrides required by Solidity.

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}

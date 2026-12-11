# StudioNet deployment history

## Initial deployment

- Chain ID 61999.
- Contract `0xc15E10DdA3E5734774a84815aDAcb43e236B659C` deployed with `FINALIZED / SUCCESS / MAJORITY_AGREE`. [Deployment](https://explorer-studio.genlayer.com/tx/0x33ae7a924482a5bb487c785f4014b4653a790f57a3f71d0a82142adcca3ee622)
- The three initial registrations reached `FINALIZED / SUCCESS / MAJORITY_AGREE`. [VTR-01](https://explorer-studio.genlayer.com/tx/0x469b44fd1a1557a911700fe87e92cdee7423e407f1e5f92286125a685cb2daf8) · [VTR-02](https://explorer-studio.genlayer.com/tx/0x58046526c2bd87d1d9e0007cb765cd52357a33701c252588a3c00864fb1c6f7b) · [VTR-03](https://explorer-studio.genlayer.com/tx/0x4b9ecdf2bc469d1dcabf4f6f9c0291ede4ce33fa9529593fbb2a0c241a618b73)
- VTR-01 audit fee simulation returned `LLM_ERROR: excerpt must quote a source`. The audit attempt ended in simulation before broadcast. Excerpt selection now uses an index into original rendered source lines, so the stored text comes directly from the selected source.
- Initial source SHA-256 `48ddecd064732d2077b3677e6dedd5f7e1b2cad4c0f7a3bf99805915c8417a5b`.

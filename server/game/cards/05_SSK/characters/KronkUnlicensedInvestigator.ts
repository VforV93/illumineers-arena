import { CharacterCard } from '../../../core/card/CharacterCard';


export default class KronkUnlicensedInvestigator extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '178_SSK',
            internalName: 'kronk_unlicensed investigator',
        };
    }
}

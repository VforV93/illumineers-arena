import { CharacterCard } from '../../../core/card/CharacterCard';


export default class YaoImperialSoldier extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '194_URS',
            internalName: 'yao_imperial soldier',
        };
    }
}

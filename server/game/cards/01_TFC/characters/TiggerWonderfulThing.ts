import { CharacterCard } from '../../../core/card/CharacterCard';


export default class TiggerWonderfulThing extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '127_TFC',
            internalName: 'tigger_wonderful thing',
        };
    }
}

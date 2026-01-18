import { CharacterCard } from '../../../core/card/CharacterCard';


export default class CaptainColonelSLieutenant extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '106_TFC',
            internalName: 'captain_colonel\'s lieutenant',
        };
    }
}

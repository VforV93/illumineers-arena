import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 (You may pay 4 to play this on top of one of your characters named Milo Thatch.) TAKE THEM BY SURPRISE When this character is banished, return all opposing characters to their players' hands.
// flavor_text: You don't know what you're tampering with.

export default class MiloThatchKingOfAtlantis extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '80_INK',
            internalName: 'milo thatch_king of atlantis',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TAKE THEM BY SURPRISE] When this character is banished, return all opposing characters to their players\' hands.',
            when: {
                onCardBanished: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand((context) => ({
                target: context.player.opponent.getPlayCharacters()
            }))
        });
    }
}

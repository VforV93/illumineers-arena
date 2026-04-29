import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DeckZoneDestination } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ALWAYS THERE When this character is banished, you may shuffle this card into your deck.
// flavor_text: Always ready to lend a hand... er, snout.

export default class PuaPotbelliedBuddy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '53_INK',
            internalName: 'pua_potbellied buddy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[ALWAYS THERE] When this character is banished, you may shuffle this card into your deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.moveCard((context) => ({
                target: context.source,
                destination: DeckZoneDestination.DeckTop,
                shuffleMovedCards: true,
            })),
        });
    }
}

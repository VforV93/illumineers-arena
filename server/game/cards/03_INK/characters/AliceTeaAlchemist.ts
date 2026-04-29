import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CURIOUSER AND CURIOUSER — Exert chosen opposing character and all other opposing characters with the same name.
// flavor_text: With the right tea leaves and a little magic, she creates the perfect cup for any party guest.

export default class AliceTeaAlchemist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '35_INK',
            internalName: 'alice_tea alchemist',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[CURIOUSER AND CURIOUSER] — Exert chosen opposing character and all other opposing characters with the same name.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.exert((context) => ({ target: context.target })),
                    AbilityHelper.immediateEffects.exert((context) => ({
                        target: context.player.opponent.getPlayCharacters({
                            condition: (card) =>
                                card !== context.target &&
                                card.hasName(context.target.title),
                        }),
                    })),
                ]),
            },
        });
    }
}

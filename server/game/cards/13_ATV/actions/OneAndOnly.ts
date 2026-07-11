import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Choose a character. Banish all other characters with the same name as that character.
// flavor_text: "Is that. . . . me? The vine made a copy of <me> to defend itself?!"

export default class OneAndOnly extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '67_ATV',
            internalName: 'one and only',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Choose a character. Banish all other characters with the same name as that character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat((context) => ({
                    target: [...context.game.allCards].filter(
                        (c) => c.isCharacter() && c.isInPlay() && c !== context.target && c.hasName(context.target.title),
                    ),
                })),
            },
        });
    }
}

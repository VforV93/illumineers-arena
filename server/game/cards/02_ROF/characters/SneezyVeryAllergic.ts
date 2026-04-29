import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Ah-choo!\ Whenever you play this character or another Seven Dwarfs character, you may give chosen character -1 strength this turn.
// flavor_text: Look out! He's gonna blow!

export default class SneezyVeryAllergic extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '22_ROF',
            internalName: 'sneezy_very allergic',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[AH-CHOO!] Whenever you play this character or another Seven Dwarfs character, you may give chosen character -1 <STRENGTH> this turn.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller &&
                    (event.card === context.source || event.card.hasSomeSubtype(Subtype.Seven_Dwarfs)),
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -1,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    }),
                })),
            },
        });
    }
}

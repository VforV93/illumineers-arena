import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: READY OR NOT! When you play this character and when he leaves play, chosen character gains Challenger +3 this turn. (They get +3 while challenging.)
// flavor_text: He'll be out of this in a snap!

export default class MerlinCrab extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '50_ROF',
            internalName: 'merlin_crab',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[READY OR NOT!]',
            text: 'When you play this character and when he leaves play, chosen character gains Challenger +3 this turn.'
        });

        registrar.addWhenPlayedAbility({
            title: '[READY OR NOT!] When you play this character, chosen character gains Challenger +3 this turn.',
            hideFromPanel: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 3 }),
                })),
            },
        });

        registrar.addTriggeredAbility({
            title: '[READY OR NOT!] When this character leaves play, chosen character gains Challenger +3 this turn.',
            hideFromPanel: true,
            when: {
                [EventName.OnCardLeavesPlay]: (event, context) => event.card === context.source,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 3 }),
                })),
            },
        });
    }
}

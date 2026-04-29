import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Support (Whenever this character quests, you may add their to another chosen character's this turn.) STRIKE UP THE MUSIC When you play this character, chosen character gains Support this turn.

export default class MickeyMouseLeaderOfTheBand extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '15_URS',
            internalName: 'mickey mouse_leader of the band',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[STRIKE UP THE MUSIC] When you play this character, chosen character gains Support this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Support),
                })),
            },
        });
    }
}

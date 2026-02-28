// rules_text: TIME TO MOVE IT! When you play this character, chosen character gains Rush this turn.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CogsworthIlluminaryWatchman extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '37_SSK',
            internalName: 'cogsworth_illuminary watchman',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TIME TO MOVE IT!] When you play this character, chosen character gains Rush this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Rush }),
                }),
            },
        });
    }
}

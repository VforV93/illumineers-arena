import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityPermission, CardType, KeywordName, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SHADOW POWER When you play this character, you may give chosen character Challenger +2 and Resist +2 until the start of your next turn. ETERNAL NIGHT Your Gargoyle characters lose the Stone by Day ability.
export default class AngelaNightWarrior extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '187_WSP',
            internalName: 'angela_night warrior',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SHADOW POWER] When you play this character, you may give chosen character Challenger +2 and Resist +2 until the start of your next turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    targetPlayer: context.player,
                    effect: [
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
                    ],
                })),
            },
        });

        registrar.addConstantAbility({
            title: '[ETERNAL NIGHT] Your Gargoyle characters lose the Stone by Day ability.',
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.playerCan(AbilityPermission.IgnoreStoneByDay),
        });
    }
}

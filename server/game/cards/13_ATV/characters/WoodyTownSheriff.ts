import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Move Along\ When you play this character, until the start of your next turn, chosen opposing character can't challenge and must quest if able.
// flavor_text: "This town ain't big enough for the two of us."

export default class WoodyTownSheriff extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '13_ATV',
            internalName: 'woody_town sheriff',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Move Along] When you play this character, until the start of your next turn, chosen opposing character can\'t challenge and must quest if able.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.player,
                    effect: [
                        AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                        AbilityHelper.ongoingEffects.mustQuest(),
                    ],
                })),
            },
        });
    }
}

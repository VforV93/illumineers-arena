import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, KeywordName, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gains Resist +2 until the start of your next turn. If a Hero character is chosen, they may also challenge ready characters this turn.
export default class OneLastHope extends SongCard {
    protected override getImplementationId() {
        return {
            id: '197_URS',
            internalName: 'one last hope',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen character gains Resist +2 until the start of your next turn. If a Hero character is chosen, they may also challenge ready characters this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                        target: context.target,
                        targetPlayer: context.player,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({
                            keyword: KeywordName.Resist,
                            amount: 2,
                        }),
                    })),
                    AbilityHelper.immediateEffects.conditional((context) => ({
                        condition: () => {
                            const target = context.target;
                            return !!(target?.isCharacter?.() && target.hasSomeSubtype(Subtype.Hero));
                        },
                        onTrue: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                            target: context.target,
                            effect: AbilityHelper.ongoingEffects.canAttackReadyCharacters(),
                        })),
                        onFalse: AbilityHelper.immediateEffects.noAction(),
                    })),
                ]),
            },
        });
    }
}

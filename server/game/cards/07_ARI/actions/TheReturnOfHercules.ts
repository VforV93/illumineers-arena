import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each player may reveal a character card from their hand and play it for free.
// flavor_text: Congratulations, Wonderboy. You'll make one heck of a god. —Megara

export default class TheReturnOfHercules extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '118_ARI',
            internalName: 'the return of hercules',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each player may reveal a character card from their hand and play it for free.',
            targetResolvers: {
                selfChoice: {
                    mode: TargetMode.UpTo,
                    numCards: 1,
                    canChooseNoCards: true,
                    zoneFilter: ZoneName.Hand,
                    controller: RelativePlayer.Self,
                    cardTypeFilter: CardType.Character,
                    immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
                },
                opponentChoice: {
                    mode: TargetMode.UpTo,
                    numCards: 1,
                    choosingPlayer: RelativePlayer.Opponent,
                    canChooseNoCards: true,
                    zoneFilter: ZoneName.Hand,
                    controller: RelativePlayer.Opponent,
                    cardTypeFilter: CardType.Character,
                    immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
                }
            },
            then: (thenContext) => ({
                title: 'Play the selected characters for free.',
                immediateEffect: AbilityHelper.immediateEffects.sequential(() => {
                    const systems = [];
                    const selfChoice = Array.isArray(thenContext.targets.selfChoice)
                        ? thenContext.targets.selfChoice[0]
                        : thenContext.targets.selfChoice;
                    const opponentChoice = Array.isArray(thenContext.targets.opponentChoice)
                        ? thenContext.targets.opponentChoice[0]
                        : thenContext.targets.opponentChoice;

                    if (selfChoice) {
                        systems.push(
                            AbilityHelper.immediateEffects.playCardFromHand({
                                target: selfChoice,
                                playAsType: CardType.Character,
                                adjustCost: { costAdjustType: CostAdjustType.Free }
                            })
                        );
                    }

                    if (opponentChoice) {
                        systems.push(
                            AbilityHelper.immediateEffects.playCardFromHand({
                                target: opponentChoice,
                                playerOverride: RelativePlayer.Opponent,
                                playAsType: CardType.Character,
                                adjustCost: { costAdjustType: CostAdjustType.Free }
                            })
                        );
                    }

                    return systems;
                })
            })
        });
    }
}

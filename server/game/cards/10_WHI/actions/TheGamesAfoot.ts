import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheGamesAfoot extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '198_WHI',
            internalName: 'the game\'s afoot!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Move up to 2 of your characters to the same location for free. That location gains Resist +2 until the start of your next turn.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.UpTo,
                numCards: 2,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Choose a location to move the chosen characters to and grant it Resist +2.',
                targetResolver: {
                    cardTypeFilter: CardType.Location,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Location,
                    immediateEffect: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.moveToLocation({
                            ignoreMoveCost: true,
                            charactersToMove: ifYouDoContext.target
                        }),
                        AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                            targetPlayer: context.player,
                            effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 })
                        }))
                    ])
                }
            })
        });
    }
}

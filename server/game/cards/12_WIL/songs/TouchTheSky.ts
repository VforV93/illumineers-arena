import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can {E} to sing this song for free.) Move a character of yours to a location for free. Then, draw cards equal to that location's {L}.

export default class TouchTheSky extends SongCard {
    protected override getImplementationId () {
        return {
            id: '199_WIL',
            internalName: 'touch the sky',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Move a character of yours to a location for free. Then, draw cards equal to that location\'s <LORE>.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Choose a location to move the character to.',
                targetResolver: {
                    cardTypeFilter: CardType.Location,
                    zoneFilter: ZoneName.Location,
                    controller: RelativePlayer.Self,
                    immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                        const location = context.target as any;
                        const loreAmount = location?.getQuestValue?.() ?? 0;
                        return [
                            AbilityHelper.immediateEffects.moveToLocation({
                                ignoreMoveCost: true,
                                charactersToMove: ifYouDoContext.target,
                            }),
                            // If the targetResolver selection is not referencing the player, without the target, the draw will be not performed(skipped).
                            AbilityHelper.immediateEffects.draw({ target: ifYouDoContext.player, amount: loreAmount }),
                        ];
                    }),
                },
            }),
        });
    }
}

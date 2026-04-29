import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TransportPod extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '100_AZS',
            internalName: 'transport pod',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[GIVE \'EM A SHOW] At the start of your turn, you may move a character of yours to a location for free.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            targetResolver: {
                canChooseNoCards: true,
                hideCancel: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => {
                    if (!card.isCharacter()) {
                        return false;
                    }
                    const locations = context.source.owner.getPlayLocations();
                    if (locations.length === 0) {
                        return false;
                    }
                    return !card.parentLocation || locations.some((loc) => !card.isInLocation(loc));
                },
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Choose a location to move the character to.',
                ifYouDoCondition: () => !!ifYouDoContext.target,
                targetResolver: {
                    cardTypeFilter: CardType.Location,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Location,
                    cardCondition: (loc) => ifYouDoContext.target?.isCharacter() && !ifYouDoContext.target.isInLocation(loc),
                    immediateEffect: AbilityHelper.immediateEffects.moveToLocation({
                        ignoreMoveCost: true,
                        charactersToMove: [ifYouDoContext.target],
                    }),
                },
            }),
        });
    }
}
